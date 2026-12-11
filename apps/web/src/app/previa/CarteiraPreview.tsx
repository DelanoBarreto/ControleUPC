"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Building2,
  CalendarDays,
  ChevronRight,
  FileCheck2,
  Search
} from "lucide-react";
import { DossiePreview } from "./DossiePreview";
import { Modelo01Preview } from "@/components/modelo01/Modelo01Preview";

type Situacao = "Em andamento" | "Aguardando documentos" | "Revisão" | "Pronta para assinatura";

type Unidade = {
  municipio: string;
  sigla: string;
  codigoUpc: string;
  unidade: string;
  responsavel: string;
  exercicio: number;
  pendencias: number;
  progresso: number;
  situacao: Situacao;
  tone: "blue" | "amber" | "violet" | "green";
};

const unidades: Unidade[] = [
  { municipio: "Horizonte", sigla: "HZ", codigoUpc: "0301", unidade: "Secretaria de Educação", responsavel: "Paulo Mendes", exercicio: 2024, pendencias: 0, progresso: 100, situacao: "Pronta para assinatura", tone: "blue" },
  { municipio: "Horizonte", sigla: "HZ", codigoUpc: "0501", unidade: "Secretaria de Saúde", responsavel: "Camila Rocha", exercicio: 2026, pendencias: 2, progresso: 88, situacao: "Revisão", tone: "blue" },
  { municipio: "Horizonte", sigla: "HZ", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Marina Costa", exercicio: 2025, pendencias: 0, progresso: 100, situacao: "Pronta para assinatura", tone: "blue" },
  { municipio: "Horizonte", sigla: "HZ", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Marina Costa", exercicio: 2026, pendencias: 8, progresso: 68, situacao: "Aguardando documentos", tone: "blue" },
  { municipio: "Sobral", sigla: "SB", codigoUpc: "0301", unidade: "Secretaria de Educação", responsavel: "Paulo Mendes", exercicio: 2026, pendencias: 3, progresso: 84, situacao: "Em andamento", tone: "green" },
  { municipio: "Fortaleza", sigla: "FO", codigoUpc: "0501", unidade: "Secretaria de Saúde", responsavel: "Camila Rocha", exercicio: 2026, pendencias: 12, progresso: 46, situacao: "Aguardando documentos", tone: "amber" },
  { municipio: "Aracati", sigla: "AR", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Rafael Nunes", exercicio: 2026, pendencias: 2, progresso: 92, situacao: "Revisão", tone: "violet" },
  { municipio: "Itapipoca", sigla: "IT", codigoUpc: "0301", unidade: "Secretaria de Educação", responsavel: "Marina Costa", exercicio: 2026, pendencias: 6, progresso: 71, situacao: "Em andamento", tone: "blue" },
  { municipio: "Crateús", sigla: "CR", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Paulo Mendes", exercicio: 2026, pendencias: 1, progresso: 98, situacao: "Pronta para assinatura", tone: "green" },
  { municipio: "Iguatu", sigla: "IG", codigoUpc: "0501", unidade: "Secretaria de Saúde", responsavel: "Camila Rocha", exercicio: 2026, pendencias: 9, progresso: 57, situacao: "Aguardando documentos", tone: "amber" },
  { municipio: "Quixadá", sigla: "QX", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Rafael Nunes", exercicio: 2026, pendencias: 4, progresso: 79, situacao: "Em andamento", tone: "blue" },
  { municipio: "Maracanaú", sigla: "MC", codigoUpc: "0301", unidade: "Secretaria de Educação", responsavel: "Marina Costa", exercicio: 2026, pendencias: 5, progresso: 76, situacao: "Revisão", tone: "violet" },
  { municipio: "Eusébio", sigla: "EU", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Paulo Mendes", exercicio: 2026, pendencias: 7, progresso: 63, situacao: "Em andamento", tone: "blue" },
  { municipio: "Canindé", sigla: "CA", codigoUpc: "0501", unidade: "Secretaria de Saúde", responsavel: "Camila Rocha", exercicio: 2026, pendencias: 10, progresso: 52, situacao: "Aguardando documentos", tone: "amber" },
  { municipio: "Tauá", sigla: "TA", codigoUpc: "0201", unidade: "Gabinete do Prefeito", responsavel: "Rafael Nunes", exercicio: 2026, pendencias: 0, progresso: 100, situacao: "Pronta para assinatura", tone: "green" }
];

const situacoes: Situacao[] = ["Em andamento", "Aguardando documentos", "Revisão", "Pronta para assinatura"];

function normalizar(texto: string) {
  return texto.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

const carteira = new Map<string, Unidade[]>();
for (const item of unidades) {
  const prestacoes = carteira.get(item.municipio);
  if (prestacoes) prestacoes.push(item);
  else carteira.set(item.municipio, [item]);
}

function agruparPorExercicio(prestacoes: Unidade[]) {
  const grupos = new Map<number, Unidade[]>();
  for (const item of prestacoes) {
    const grupo = grupos.get(item.exercicio);
    if (grupo) grupo.push(item);
    else grupos.set(item.exercicio, [item]);
  }
  return [...grupos].sort(([a], [b]) => b - a);
}

export function CarteiraPreview({ municipio, exercicio, upc, modelo01 }: {
  municipio?: string;
  exercicio?: string;
  upc?: string;
  modelo01: boolean;
}) {
  const prestacoes = municipio ? carteira.get(municipio) : undefined;
  const exercicios = prestacoes ? agruparPorExercicio(prestacoes) : [];
  const selecionado = exercicios.find(([ano]) => String(ano) === exercicio);
  const unidade = selecionado?.[1].find((item) => item.codigoUpc === upc);

  return (
    <main className="portfolio-page">
      <header className="portfolio-header">
        <div className="portfolio-header-top">
          <Link className="portfolio-brand" href="/previa">
            <span className="portfolio-brand-mark"><FileCheck2 aria-hidden="true" size={19} /></span>
            <span>ContasGov360</span>
          </Link>
          <span className="portfolio-demo-badge">Prévia com dados fictícios</span>
        </div>
      </header>
      <div className="portfolio-main portfolio-workspace">
        <nav aria-label="Caminho da página" className="portfolio-breadcrumb">
          {prestacoes ? <Link href="/previa">Carteira de municípios</Link> : <span>Escritório Modelo</span>}
          <ChevronRight aria-hidden="true" size={14} />
          {selecionado ? (
            <>
              <Link href={{ pathname: "/previa", query: { municipio } }}>{municipio}</Link>
              <ChevronRight aria-hidden="true" size={14} />
              {unidade ? (
                <>
                  <Link href={{ pathname: "/previa", query: { municipio, exercicio } }}>{selecionado[0]}</Link>
                  <ChevronRight aria-hidden="true" size={14} />
                  {modelo01 ? (
                    <>
                      <Link href={{ pathname: "/previa", query: { municipio, exercicio, upc } }}>Dossiê {unidade.codigoUpc}</Link>
                      <ChevronRight aria-hidden="true" size={14} />
                      <span aria-current="page">Modelo 01</span>
                    </>
                  ) : <span aria-current="page">Dossiê {unidade.codigoUpc}</span>}
                </>
              ) : <span aria-current="page">{selecionado[0]}</span>}
            </>
          ) : (
            <span aria-current="page">{prestacoes ? municipio : "Carteira de municípios"}</span>
          )}
        </nav>
        {unidade && modelo01 ? (
          <Modelo01Preview key={`${unidade.municipio}-${unidade.exercicio}-${unidade.codigoUpc}`} contexto={unidade} />
        ) : unidade ? (
          <DossiePreview key={`${unidade.municipio}-${unidade.exercicio}-${unidade.codigoUpc}`} unidade={unidade}>
            <StatusPill status={unidade.situacao} />
          </DossiePreview>
        ) : municipio && selecionado ? (
          <PrestacoesMunicipio
            key={`${municipio}-${selecionado[0]}`}
            municipio={municipio}
            exercicio={selecionado[0]}
            prestacoes={selecionado[1]}
            upcIndisponivel={Boolean(upc)}
          />
        ) : municipio && prestacoes ? (
          <ListaExercicios municipio={municipio} exercicios={exercicios} />
        ) : <ListaMunicipios />}
      </div>
    </main>
  );
}

function ListaMunicipios() {
  const [busca, setBusca] = useState("");
  const municipios = [...carteira.entries()]
    .filter(([nome]) => normalizar(nome).includes(normalizar(busca)))
    .sort(([a], [b]) => a.localeCompare(b, "pt-BR"));

  return (
    <>
      <section className="portfolio-intro">
        <div>
          <h1>Carteira de municípios</h1>
          <p className="portfolio-subtitle">Selecione um município para escolher o exercício.</p>
        </div>
      </section>
      <section className="portfolio-results portfolio-city-panel" aria-label="Municípios do escritório">
        <div className="portfolio-city-toolbar">
          <CampoBusca label="Buscar município" value={busca} onChange={setBusca} placeholder="Ex.: Horizonte" />
          <span role="status">{municipios.length} de {carteira.size} municípios</span>
        </div>
        <ul className="portfolio-city-list">
          {municipios.map(([nome, prestacoes]) => {
            const { sigla, tone } = prestacoes[0];
            const anos = agruparPorExercicio(prestacoes).map(([ano]) => ano);
            return (
              <li key={nome}>
                <Link className="portfolio-city-link" href={{ pathname: "/previa", query: { municipio: nome } }}>
                  <span aria-hidden="true" className={`portfolio-city-mark ${tone}`}>{sigla}</span>
                  <strong>{nome}</strong>
                  <span>{anos.length === 1 ? "Exercício " : "Exercícios "}{anos.join(", ")}</span>
                  <span>{prestacoes.length} {prestacoes.length === 1 ? "prestação" : "prestações"}</span>
                  <ChevronRight aria-hidden="true" size={18} />
                </Link>
              </li>
            );
          })}
        </ul>
        {municipios.length === 0 && (
          <div className="portfolio-empty">
            <strong>Nenhum município encontrado</strong>
            <button onClick={() => setBusca("")} type="button">Limpar busca</button>
          </div>
        )}
      </section>
    </>
  );
}

function ListaExercicios({ municipio, exercicios }: { municipio: string; exercicios: [number, Unidade[]][] }) {
  return (
    <>
      <section className="portfolio-intro">
        <div>
          <h1>Exercícios de {municipio}</h1>
          <p className="portfolio-subtitle">Escolha o ano para ver as UPCs daquele exercício.</p>
        </div>
        <Link className="portfolio-outline-button" href="/previa">
          <Building2 aria-hidden="true" size={17} /> Trocar município
        </Link>
      </section>
      <section className="portfolio-results" aria-label="Exercícios disponíveis">
        <div className="portfolio-results-summary">
          <h2 className="portfolio-result-count">Exercícios disponíveis</h2>
        </div>
        <ul className="portfolio-city-list">
          {exercicios.map(([ano, prestacoes]) => {
            const pendencias = prestacoes.reduce((total, item) => total + item.pendencias, 0);
            const upcs = new Set(prestacoes.map((item) => item.codigoUpc)).size;
            return (
              <li key={ano}>
                <Link className="portfolio-city-link" href={{ pathname: "/previa", query: { municipio, exercicio: ano } }}>
                  <span className="portfolio-city-mark"><CalendarDays aria-hidden="true" size={17} /></span>
                  <strong>{ano}</strong>
                  <span>{upcs} {upcs === 1 ? "UPC" : "UPCs"}</span>
                  <span>{pendencias ? `${pendencias} ${pendencias === 1 ? "pendência" : "pendências"}` : "Sem pendências"}</span>
                  <ChevronRight aria-hidden="true" size={18} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function CampoBusca({ label, value, onChange, placeholder }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="portfolio-field">
      <span>{label}</span>
      <div>
        <Search aria-hidden="true" size={17} />
        <input type="search" onChange={(event) => onChange(event.target.value)} placeholder={placeholder} value={value} />
      </div>
    </label>
  );
}

function PrestacoesMunicipio({ municipio, exercicio, prestacoes, upcIndisponivel }: {
  municipio: string;
  exercicio: number;
  prestacoes: Unidade[];
  upcIndisponivel: boolean;
}) {
  const [situacao, setSituacao] = useState("");
  const [busca, setBusca] = useState("");

  const filtradas = prestacoes.filter((item) =>
    (!situacao || item.situacao === situacao) &&
    normalizar(`${item.codigoUpc} ${item.unidade} ${item.responsavel}`).includes(normalizar(busca))
  );

  function limparFiltros() {
    setSituacao("");
    setBusca("");
  }

  function exportarResumo() {
    const linhas = [
      ["Município", "UPC", "Exercício", "Situação", "Pendências", "Progresso"],
      ...filtradas.map((item) => [municipio, `${item.codigoUpc} - ${item.unidade}`, String(exercicio), item.situacao, String(item.pendencias), `${item.progresso}%`])
    ];
    const csv = linhas.map((linha) => linha.map((valor) => `"${valor.replaceAll('"', '""')}"`).join(";")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    link.download = `prestacoes-${normalizar(municipio)}-${exercicio}-demonstracao.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <>
      <section className="portfolio-intro">
        <div>
          <h1>Prestações de {municipio} · {exercicio}</h1>
          <p className="portfolio-subtitle">Consulte as unidades, os responsáveis e as pendências do município.</p>
        </div>
        <div className="portfolio-context-actions">
          <Link className="portfolio-outline-button" href={{ pathname: "/previa", query: { municipio } }}>
            <CalendarDays aria-hidden="true" size={17} /> Trocar exercício
          </Link>
          <Link className="portfolio-outline-button" href="/previa">
            <Building2 aria-hidden="true" size={17} /> Trocar município
          </Link>
        </div>
      </section>

      {upcIndisponivel && <p className="portfolio-context-note" role="status">Essa UPC não está disponível neste município e exercício. Escolha uma unidade abaixo.</p>}
      <section aria-label="Filtros das prestações" className="portfolio-filter-panel portfolio-municipal-filter">
        <CampoBusca label="Buscar UPC ou responsável" value={busca} onChange={setBusca} placeholder="Ex.: 0501 ou Secretaria de Saúde" />
        <label className="portfolio-field">
          <span>Situação</span>
          <select onChange={(event) => setSituacao(event.target.value)} value={situacao}>
            <option value="">Todas as situações</option>
            {situacoes.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </section>

      <section aria-label="Resultados da consulta" className="portfolio-results">
        <div className="portfolio-results-summary">
          <h2 className="portfolio-result-count" aria-live="polite">
            {filtradas.length} {filtradas.length === 1 ? "prestação encontrada" : "prestações encontradas"}
          </h2>
          <button className="portfolio-outline-button" disabled={!filtradas.length} onClick={exportarResumo} type="button">
            <ArrowDownToLine aria-hidden="true" size={17} /> Exportar resumo
          </button>
        </div>
        {filtradas.length ? (
          <ul className="portfolio-city-list portfolio-record-list">
            {filtradas.map((item) => (
              <li className="portfolio-record" key={item.codigoUpc}>
                <div className="portfolio-record-name">
                  <strong>{item.codigoUpc} - {item.unidade}</strong>
                  <span>{item.responsavel}</span>
                </div>
                <StatusPill status={item.situacao} />
                <span>{item.pendencias > 0 ? `${item.pendencias} ${item.pendencias === 1 ? "pendência" : "pendências"}` : "Sem pendências"}</span>
                <span>{item.progresso}% concluído</span>
                <Link
                  aria-label={`Ver dossiê de ${item.codigoUpc} - ${item.unidade}`}
                  className="portfolio-outline-button"
                  href={{ pathname: "/previa", query: { municipio, exercicio, upc: item.codigoUpc } }}
                >
                  Ver dossiê <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="portfolio-empty">
            <strong>Nenhuma prestação encontrada para {exercicio}</strong>
            <button onClick={limparFiltros} type="button">Limpar filtros</button>
          </div>
        )}
      </section>
    </>
  );
}

function StatusPill({ status }: { status: Situacao }) {
  const tone = status === "Pronta para assinatura" ? "ready" : status === "Revisão" ? "review" : status === "Aguardando documentos" ? "waiting" : "working";
  return <span className={`portfolio-status ${tone}`}><span />{status}</span>;
}
