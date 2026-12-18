import LocalizedLanguageGate, { gateMetadata } from "../../idioma/LocalizedLanguageGate";
export const generateMetadata = () => gateMetadata("ms");
export default function Page() { return <LocalizedLanguageGate locale="ms" />; }
