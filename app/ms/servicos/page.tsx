import ServicesPage from "../../services/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { servicesLocaleCopy } from "../../../src/components/services/servicesLocaleCopy";
export const metadata = buildPageMetadata("/servicos", "ms", servicesLocaleCopy.ms.seo);
export default ServicesPage;
