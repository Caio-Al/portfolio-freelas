import { BarraDemo } from "@/components/demo/barra-demo";
import { AutoSheetApp } from "@/components/autosheet/app";

export default function AutomacaoPage() {
  return (
    <div className="pt-10">
      <BarraDemo produto="AutoSheet" />
      <AutoSheetApp />
    </div>
  );
}
