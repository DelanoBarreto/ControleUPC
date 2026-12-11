"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useRascunhoRol, type ContextoUpc } from "@/components/modelo01/modelo01-rascunho";

const checklist = [
  { inciso: "I", titulo: "Modelo 01 · Rol de Responsáveis", acao: "Conferir nomes, funções e períodos de gestão." },
  { inciso: "II", titulo: "Relatório de desempenho da gestão", acao: "Conferir as metas e os resultados relatados pela unidade." },
  { inciso: "III", titulo: "Balanço orçamentário", acao: "Reunir o demonstrativo e conferir o exercício de referência." },
  { inciso: "III", titulo: "Balanço financeiro", acao: "Conferir os saldos e identificar a versão para revisão." },
  { inciso: "III", titulo: "Balanço patrimonial", acao: "Confirmar se o demonstrativo corresponde à UPC." },
  { inciso: "III", titulo: "Notas explicativas", acao: "Conferir as notas que acompanham os demonstrativos." },
  { inciso: "IV", titulo: "Parecer do controle interno", acao: "Acompanhar o recebimento do parecer da unidade." },
  { inciso: "IV", titulo: "Relatório do controle interno", acao: "Conferir a versão encaminhada pela unidade." },
  { inciso: "V", titulo: "Relação de bens", acao: "Conferir o período e a identificação do inventário." },
  { inciso: "V", titulo: "Ato de designação", acao: "Reunir os atos relacionados ao período da prestação." },
  { inciso: "VI", titulo: "Anexos complementares", acao: "Identificar quais anexos serão incluídos na pasta." },
  { inciso: "VI", titulo: "Índice da prestação", acao: "Conferir a ordem das peças e dos anexos." }
].map((item, index) => ({ ...item, id: `item-dossie-${index + 1}` }));

const incisos = [...new Set(checklist.map((item) => item.inciso))];

type UnidadeDossie = ContextoUpc & {
  responsavel: string;
  pendencias: number;
  progresso: number;
  situacao: string;
};

export function DossiePreview({ unidade, children }: { unidade: UnidadeDossie; children: ReactNode }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const { rascunho } = useRascunhoRol(unidade);
  const itens = checklist.map((item, index) => ({
    ...item,
    pendente: index === 0 && rascunho ? !rascunho.revisado : index < unidade.pendencias
  }));
  const pendencias = itens.filter((item) => item.pendente).length;
  const modeloHref = { pathname: "/previa", query: { municipio: unidade.municipio, exercicio: unidade.exercicio, upc: unidade.codigoUpc, modelo: "01" } };
  const proximo = itens.find((item) => item.pendente);
  const contexto = { municipio: unidade.municipio, exercicio: unidade.exercicio };

  return (
    <div className="portfolio-dossier">
      <section className="portfolio-intro">
        <div>
          <h1>Dossiê da UPC</h1>
          <p className="portfolio-dossier-unit">{unidade.codigoUpc} - {unidade.unidade}</p>
          <p className="portfolio-subtitle">{unidade.municipio} · Exercício {unidade.exercicio}</p>
        </div>
        <Link className="portfolio-outline-button" href={{ pathname: "/previa", query: contexto }}>
          <ArrowLeft aria-hidden="true" size={17} /> Voltar às prestações
        </Link>
      </section>

      <dl className="portfolio-dossier-meta">
        <div><dt>Responsável no escritório</dt><dd>{unidade.responsavel}</dd></div>
        <div><dt>Situação</dt><dd>{children}</dd></div>
        <div><dt>Andamento</dt><dd>{unidade.progresso}% concluído</dd></div>
        <div><dt>Pendências abertas</dt><dd>{pendencias}</dd></div>
      </dl>

      <section aria-label="Próxima ação" className="portfolio-dossier-next">
        <div>
          <h2>Próxima ação</h2>
          <p>{proximo ? proximo.titulo : unidade.situacao === "Pronta para assinatura" ? "Encaminhar para assinatura" : "Nenhuma pendência aberta"}</p>
        </div>
        {proximo && (
          <a className="portfolio-outline-button" href={`#${proximo.id}`} onClick={() => setAberto(proximo.id)}>
            Abrir pendência <ArrowRight aria-hidden="true" size={17} />
          </a>
        )}
      </section>

      <section className="portfolio-results" aria-labelledby="dossie-checklist">
        <div className="portfolio-dossier-list-heading">
          <h2 id="dossie-checklist">Checklist de documentos</h2>
          <p>Exemplo com dados fictícios. Os incisos e documentos oficiais serão definidos por exercício.</p>
        </div>
        {incisos.map((inciso) => (
          <section className="portfolio-inciso" key={inciso} aria-labelledby={`inciso-${inciso}`}>
            <h3 id={`inciso-${inciso}`}>Inciso {inciso}</h3>
            <ul className="portfolio-city-list">
              {itens.filter((item) => item.inciso === inciso).map((item) => (
                <li id={item.id} key={item.id} className="portfolio-dossier-item">
                  <button
                    className="portfolio-dossier-item-button"
                    type="button"
                    aria-expanded={aberto === item.id}
                    aria-controls={`${item.id}-detalhes`}
                    onClick={() => setAberto(aberto === item.id ? null : item.id)}
                  >
                    <strong>{item.titulo}</strong>
                    <span className={`portfolio-status ${item.pendente ? "waiting" : "ready"}`}>{item.pendente ? "Pendente" : "Conferido"}</span>
                    <ChevronDown aria-hidden="true" size={17} />
                  </button>
                  <div className="portfolio-dossier-detail" id={`${item.id}-detalhes`} hidden={aberto !== item.id}>
                    <p>{item.pendente ? item.acao : "Documento conferido para esta prestação demonstrativa."}</p>
                    <p>Responsável no escritório: <strong>{unidade.responsavel}</strong></p>
                    {item.id === checklist[0].id && (
                      <Link className="portfolio-outline-button" href={modeloHref}>
                        Abrir Modelo 01 <ArrowRight aria-hidden="true" size={16} />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </div>
  );
}
