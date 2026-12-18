import { MesaContent, mesaMetadata } from "../../mesa-proprietaria/MesaContent";

export const metadata = mesaMetadata("ms");

export default function Page() {
  return <MesaContent locale="ms" />;
}
