import LocalizedLanguageGate, { gateMetadata } from "../../idioma/LocalizedLanguageGate";
export const generateMetadata = () => gateMetadata("uk");
export default function Page() { return <LocalizedLanguageGate locale="uk" />; }
