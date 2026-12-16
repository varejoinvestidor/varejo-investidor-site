"""Create the offline cropped article-map paths from Natural Earth Admin 0 countries 110m."""
import argparse, hashlib, json, math, struct, zipfile
from pathlib import Path

SOURCE_PREFIX = "ne_110m_admin_0_countries"
SOURCE_SHA256 = "0f243aeac8ac6cf26f0417285b0bd33ac47f1b5bdb719fd3e0df37d03ea37110"
FRAMES = {
    "india": ((64, 4, 99, 38), ["IND"]),
    "japan": ((122, 24, 151, 47), ["JPN"]),
    "three": ((34, -13, 146, 45), ["IRN", "IND", "IDN"]),
    "china": ((72, 16, 138, 57), ["CHN"]),
    "automotive": ((-83, -57, 153, 66), ["DEU", "CHL", "CHN"]),
    "eurasia": ((16, 16, 180, 79), ["RUS", "CHN", "IRN"]),
}

def field_values(path, field):
    header_len, record_len = struct.unpack_from("<HH", path, 8)
    n_rows = struct.unpack_from("<I", path, 4)[0]
    pos = 1
    for offset in range(32, header_len - 1, 32):
        name = path[offset:offset+11].split(b"\0",1)[0].decode()
        length = path[offset+16]
        if name == field:
            return [path[header_len+i*record_len+pos:header_len+i*record_len+pos+length].decode().strip()
                    for i in range(n_rows)]
        pos += length
    raise ValueError(field)

def geometry(path):
    offset = 100
    while offset < len(path):
        _, words = struct.unpack_from(">2i", path, offset)
        record = path[offset+8:offset+8+words*2]
        shape = struct.unpack_from("<i", record)[0]
        if shape != 5:
            raise ValueError(f"Expected polygon, got {shape}")
        num_parts,num_points=struct.unpack_from("<2i", record, 36)
        starts=struct.unpack_from(f"<{num_parts}i",record,44)
        points=list(struct.iter_unpack("<2d",record[44+4*num_parts:]))
        assert len(points)==num_points
        yield [points[a:b] for a,b in zip(starts,(*starts[1:],num_points))]
        offset += 8 + words*2

def clip(points, frame):
    for d,b,sign in [(0,frame[0],1),(0,frame[2],-1),(1,frame[1],1),(1,frame[3],-1)]:
        if not points:
            break
        result=[]
        a=points[-1]
        for z in points:
            inside_a=sign*(a[d]-b)>=0
            inside_z=sign*(z[d]-b)>=0
            if inside_a!=inside_z:
                ratio=(b-a[d])/(z[d]-a[d])
                other=a[1-d]+ratio*(z[1-d]-a[1-d])
                result.append((b,other) if d==0 else (other,b))
            if inside_z:
                result.append(z)
            a=z
        points=result
    return points

def simplified(points, tolerance):
    if len(points)<3:
        return points
    ax,ay=points[0]
    bx,by=points[-1]
    dx,dy=bx-ax,by-ay
    denom=dx*dx+dy*dy
    far,index=-1,0
    for i,(x,y) in enumerate(points[1:-1],1):
        t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/denom)) if denom else 0
        d=(x-ax-t*dx)**2+(y-ay-t*dy)**2
        if d>far: far,index=d,i
    if far <= tolerance*tolerance:
        return [points[0],points[-1]]
    return simplified(points[:index+1],tolerance)[:-1]+simplified(points[index:],tolerance)

def project(parts,frame,scale_x,scale_y,tolerance=0):
    left,_,_,north=frame
    out=[]
    for points in parts:
        kept=clip(points,frame)
        if len(kept)<3: continue
        xy=[(round((x-left)*scale_x),round((north-y)*scale_y)) for x,y in kept]
        pts=[]
        for pt in xy:
            if not pts or pts[-1]!=pt: pts.append(pt)
        if len(pts)>1 and pts[0]==pts[-1]: pts.pop()
        if len(pts)<3: continue
        if tolerance:
            area=abs(sum(x*v-y*u for (x,y),(u,v) in zip(pts,pts[1:]+pts[:1])))/2
            if area<3: continue
            candidate=simplified(pts+[pts[0]],tolerance)[:-1]
            if len(candidate)>=3: pts=candidate
        out.append("M"+" ".join(f"{x},{y}" for x,y in pts)+"Z")
    return "".join(out)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("natural_earth_zip",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    checksum=hashlib.sha256(args.natural_earth_zip.read_bytes()).hexdigest()
    if checksum!=SOURCE_SHA256: raise ValueError(f"Unexpected Natural Earth ZIP SHA-256: {checksum}")
    with zipfile.ZipFile(args.natural_earth_zip) as z:
        version=z.read(f"{SOURCE_PREFIX}.VERSION.txt").decode().strip()
        countries=field_values(z.read(f"{SOURCE_PREFIX}.dbf"),"ADM0_A3")
        rings=list(geometry(z.read(f"{SOURCE_PREFIX}.shp")))
    mats={}
    assert len(rings)==len(countries) and version=="5.1.1"
    for key,(frame,highlights) in FRAMES.items():
        w=460
        scale_x=w/(frame[2]-frame[0])
        scale_y=scale_x/math.cos((frame[1]+frame[3])*math.pi/360)
        height=round((frame[3]-frame[1])*scale_y)
        paths=[(code,project(parts,frame,scale_x,scale_y,
                 0.8 if key in {"china","automotive","eurasia"} and code not in highlights else 0))
               for code,parts in zip(countries,rings)]
        assert all(any(id==code and p for id,p in paths) for code in highlights)
        mats[key]={"width":w,"height":height,
            "context":[p for c,p in paths if p and c not in highlights],
            "countries":{code:next(p for c,p in paths if c==code) for code in highlights}}
    banner=f"// Generated by scripts/generate_article_maps.py from Natural Earth Admin 0 1:110m v{version}.\n"
    args.output.write_text(banner+"export const articleMapPaths = "+json.dumps(mats,ensure_ascii=False,indent=2)+" as const;\n")
if __name__=="__main__":main()
