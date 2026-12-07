import PosPadraoOuroReel from "../../../src/components/reels/PosPadraoOuroReel";

export const metadata = {
  title: "Reels Studio · Pós-padrão-ouro",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams?: Promise<{ export?: string }>;
};

export default async function PosPadraoOuroReelPage(props: PageProps) {
  const searchParams = await props.searchParams;
  return <PosPadraoOuroReel exportMode={searchParams?.export === "1"} />;
}
