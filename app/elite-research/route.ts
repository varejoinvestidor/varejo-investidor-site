// Compatibility route: all previously shared Research URLs point to the single canonical report.
import {eliteReportPaths} from "../../src/data/eliteReportPaths";
import {isSupportedLocale} from "../../src/i18n/locales";
export async function GET(request:Request){
 const url=new URL(request.url),lang=url.searchParams.get("lang");
 const locale=isSupportedLocale(lang)?lang:"pt";
 return Response.redirect(new URL(eliteReportPaths[locale],url.origin),307);
}
