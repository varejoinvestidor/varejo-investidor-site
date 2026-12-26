import type {Metadata} from "next";
export const metadata:Metadata={title:"Partners · Área do afiliado",description:"Ambiente reservado",robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <div lang="pt-BR" dir="ltr">{children}</div>}
