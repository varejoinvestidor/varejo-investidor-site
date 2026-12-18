import { MesaContent, mesaMetadata } from "../../mesa-proprietaria/MesaContent";

export const metadata = mesaMetadata("uk");

export default function Page() {
  return <MesaContent locale="uk" />;
}
