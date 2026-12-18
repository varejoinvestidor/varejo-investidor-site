import NativePartnersPageView, { nativePartnersMetadata } from "../../partners/NativePartnersPageView";
export const generateMetadata = () => nativePartnersMetadata("uk");
export default function Page() { return <NativePartnersPageView locale="uk" />; }
