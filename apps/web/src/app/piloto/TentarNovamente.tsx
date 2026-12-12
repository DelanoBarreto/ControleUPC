"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";

export function TentarNovamente() {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  return <button type="button" className="portfolio-outline-button" disabled={pendente} aria-busy={pendente}
    onClick={() => iniciar(() => router.refresh())}>
    <RotateCw aria-hidden="true" size={17} /> {pendente ? "Consultando…" : "Tentar novamente"}
  </button>;
}
