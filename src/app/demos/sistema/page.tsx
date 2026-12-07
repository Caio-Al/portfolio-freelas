import { BarraDemo } from "@/components/demo/barra-demo";
import { FluxoApp } from "@/components/fluxo/app";

export default function SistemaPage() {
  return (
    <div className="pt-10">
      <BarraDemo produto="FluxoOS" />
      <FluxoApp />
    </div>
  );
}
