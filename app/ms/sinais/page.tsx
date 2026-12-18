import SignalsPage from "../../signals/page";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { signalsPublicRolloutSeo } from "../../../src/data/signalsPublicRolloutSeo";
export const metadata = buildPageMetadata("/sinais", "ms", signalsPublicRolloutSeo.ms);
export default SignalsPage;
