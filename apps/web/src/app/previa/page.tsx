import { CarteiraPreview } from "./CarteiraPreview";

export default async function PreviaPage({
  searchParams
}: {
  searchParams: Promise<{ municipio?: string | string[]; exercicio?: string | string[]; upc?: string | string[]; modelo?: string | string[] }>;
}) {
  const { municipio, exercicio, upc, modelo } = await searchParams;
  return (
    <CarteiraPreview
      municipio={typeof municipio === "string" ? municipio : undefined}
      exercicio={typeof exercicio === "string" ? exercicio : undefined}
      upc={typeof upc === "string" ? upc : undefined}
      modelo01={modelo === "01"}
    />
  );
}
