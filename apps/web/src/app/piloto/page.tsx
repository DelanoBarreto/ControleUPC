import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { exigirSessaoPiloto } from "@/lib/piloto/server";
import { rascunhoPilotoSchema } from "@/lib/piloto/rol";
import { montarTrilha, type Passo } from "@/lib/piloto/trilha";
import { PilotoEditor } from "./PilotoEditor";
import { TentarNovamente } from "./TentarNovamente";

const filtrosSchema = z.object({
  conta: z.uuid().optional(),
  municipio: z.uuid().optional(),
  exercicio: z.string().regex(/^\d{4}$/).optional(),
  upc: z.uuid().optional(),
  modelo: z.literal("01").optional()
});

const linhaSchema = z.object({
  upc_id: z.uuid(), municipio_id: z.uuid(), municipio: z.string(),
  exercicio: z.number(), codigo_upc: z.string(), unidade: z.string()
});

const vinculoSchema = z.object({
  conta_id: z.uuid(), perfil: z.enum(["editor", "leitor"]),
  conta: z.object({ nome: z.string() })
});

const href = (query: z.infer<typeof filtrosSchema> = {}) => ({ pathname: "/piloto", query });

export default async function PilotoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { db, usuario } = await exigirSessaoPiloto();
  const parsed = filtrosSchema.safeParse(await searchParams);
  if (!parsed.success) notFound();
  const { conta, municipio, exercicio, upc, modelo } = parsed.data;
  if ((modelo && !upc) || (upc && !exercicio) || (exercicio && !municipio) || (municipio && !conta)) notFound();

  const acesso = await db.from("conta_membro").select("conta_id, perfil, conta(nome)").eq("usuario_id", usuario);
  const vinculos = z.array(vinculoSchema).safeParse(acesso.data);
  if (acesso.error || !vinculos.success) return <Problema />;
  const vinculo = vinculos.data.find((item) => item.conta_id === conta);
  if (conta && !vinculo) notFound();

  if (!vinculo) {
    return <Painel titulo="Escolha uma conta" trilha={montarTrilha({})}>
      <Opcoes titulo="Contas autorizadas" itens={vinculos.data.map((item) => ({
        chave: item.conta_id, titulo: item.conta.nome, destino: href({ conta: item.conta_id })
      }))} vazio="Nenhuma conta foi liberada para este usuário." />
    </Painel>;
  }

  const linhas: z.infer<typeof linhaSchema>[] = [];
  const tamanhoPagina = 200;
  for (let inicio = 0; ; inicio += tamanhoPagina) {
    let consulta = db.from("carteira_piloto").select("upc_id, municipio_id, municipio, exercicio, codigo_upc, unidade").eq("conta_id", vinculo.conta_id);
    if (municipio) consulta = consulta.eq("municipio_id", municipio);
    if (exercicio) consulta = consulta.eq("exercicio", Number(exercicio));
    if (upc) consulta = consulta.eq("upc_id", upc);
    const { data, error } = await consulta.order("upc_id").range(inicio, inicio + tamanhoPagina - 1);
    const pagina = z.array(linhaSchema).safeParse(data);
    if (error || !pagina.success) return <Problema />;
    linhas.push(...pagina.data);
    if (pagina.data.length < tamanhoPagina) break;
  }
  const anterior = href({ conta });

  if (!municipio) {
    const municipios = new Map(linhas.map((item) => [item.municipio_id, item.municipio]));
    return <Painel titulo="Carteira de municípios" descricao={vinculo.conta.nome} voltar={href()} textoVoltar="Trocar conta"
      trilha={montarTrilha({ conta, contaNome: vinculo.conta.nome })}>
      <Opcoes titulo="Municípios autorizados" itens={[...municipios].sort((a, b) => a[1].localeCompare(b[1], "pt-BR")).map(([id, nome]) => ({
        chave: id, titulo: nome, destino: href({ conta, municipio: id })
      }))} vazio="Nenhuma UPC foi liberada para esta conta." />
    </Painel>;
  }

  const primeiro = linhas[0];
  if (!primeiro) notFound();

  if (!exercicio) {
    const anos = [...new Set(linhas.map((item) => item.exercicio))].sort((a, b) => b - a);
    return <Painel titulo={`Exercícios de ${primeiro.municipio}`} descricao={vinculo.conta.nome} voltar={anterior} textoVoltar="Trocar município"
      trilha={montarTrilha({ conta, contaNome: vinculo.conta.nome, municipio, municipioNome: primeiro.municipio })}>
      <Opcoes titulo="Exercícios autorizados" itens={anos.map((ano) => ({
        chave: String(ano), titulo: String(ano), destino: href({ conta, municipio, exercicio: String(ano) })
      }))} />
    </Painel>;
  }

  if (!upc) {
    return <Painel titulo={`Prestações de ${primeiro.municipio} · ${exercicio}`} descricao={vinculo.conta.nome} voltar={href({ conta, municipio })} textoVoltar="Trocar exercício"
      trilha={montarTrilha({ conta, contaNome: vinculo.conta.nome, municipio, municipioNome: primeiro.municipio, exercicio })}>
      <Opcoes titulo="UPCs autorizadas" itens={linhas.sort((a, b) => a.codigo_upc.localeCompare(b.codigo_upc)).map((item) => ({
        chave: item.upc_id, titulo: `${item.codigo_upc} - ${item.unidade}`, destino: href({ conta, municipio, exercicio, upc: item.upc_id })
      }))} />
    </Painel>;
  }

  const resultado = await db.from("rascunho_rol_piloto").select("responsaveis, revisado, versao")
    .eq("conta_id", vinculo.conta_id).eq("upc_id", upc).maybeSingle();
  if (resultado.error) return <Problema />;
  const rascunho = resultado.data ? rascunhoPilotoSchema.safeParse(resultado.data) : null;
  if (rascunho && !rascunho.success) return <Problema />;
  const salvo = rascunho?.data ?? null;
  const descricao = `${primeiro.codigo_upc} - ${primeiro.unidade} · ${primeiro.municipio} · ${exercicio}`;
  const trilhaUpc = (modelo?: "01") => montarTrilha({
    conta, contaNome: vinculo.conta.nome, municipio, municipioNome: primeiro.municipio, exercicio,
    upc, upcRotulo: `${primeiro.codigo_upc} - ${primeiro.unidade}`, modelo
  });
  const contexto = { municipio: primeiro.municipio, exercicio: primeiro.exercicio, codigoUpc: primeiro.codigo_upc, unidade: primeiro.unidade };

  if (modelo) {
    return <Painel titulo="Modelo 01 · Rol de Responsáveis" descricao={descricao} voltar={href({ conta, municipio, exercicio, upc })} textoVoltar="Voltar ao Dossiê" trilha={trilhaUpc("01")}>
      {vinculo.perfil === "leitor" && <p className="portfolio-context-note">Seu acesso permite consultar o modelo.</p>}
      <PilotoEditor key={`${conta}-${upc}`} contexto={contexto} conta={vinculo.conta_id} upc={upc}
        inicial={salvo} versao={resultado.data?.versao ?? null} somenteLeitura={vinculo.perfil === "leitor"} />
    </Painel>;
  }

  return <Painel titulo="Dossiê da UPC" descricao={descricao} voltar={href({ conta, municipio, exercicio })} textoVoltar="Voltar às prestações" trilha={trilhaUpc()}>
    <Opcoes titulo="Documentos do piloto" itens={[{
      chave: "modelo-01", titulo: `Modelo 01 · Rol de Responsáveis — ${salvo?.revisado ? "Conferido" : salvo ? "Rascunho" : "Pendente"}`,
      destino: href({ conta, municipio, exercicio, upc, modelo: "01" })
    }]} />
  </Painel>;
}

function Painel({ titulo, descricao, voltar, textoVoltar, trilha, children }: {
  titulo: string; descricao?: string; voltar?: ReturnType<typeof href>; textoVoltar?: string; trilha?: Passo[]; children: React.ReactNode;
}) {
  return <main className="portfolio-page">
    <header className="portfolio-header">
      <div className="portfolio-header-top">
        <Link className="portfolio-brand" href="/piloto">ContasGov360</Link>
        <span className="portfolio-demo-badge">Piloto integrado</span>
      </div>
    </header>
    <div className="portfolio-main">
      {trilha && <nav aria-label="Caminho da página" className="portfolio-breadcrumb portfolio-breadcrumb-piloto">
        {trilha.map((passo, i) => <Fragment key={`${i}-${passo.rotulo}`}>
          {i > 0 && <ChevronRight aria-hidden="true" size={14} />}
          {passo.query ? <Link href={href(passo.query)}>{passo.rotulo}</Link> : <span aria-current="page">{passo.rotulo}</span>}
        </Fragment>)}
      </nav>}
      <section className="portfolio-intro">
        <div><h1>{titulo}</h1>{descricao && <p className="portfolio-subtitle">{descricao}</p>}</div>
        {voltar && <Link className="portfolio-outline-button" href={voltar}><ArrowLeft aria-hidden="true" size={17} /> {textoVoltar}</Link>}
      </section>
      {children}
    </div>
  </main>;
}

function Opcoes({ titulo, itens, vazio }: {
  titulo: string; itens: { chave: string; titulo: string; destino: ReturnType<typeof href> }[]; vazio?: string;
}) {
  return <section className="portfolio-results" aria-label={titulo}>
    <div className="portfolio-results-summary"><h2 className="portfolio-result-count">{titulo}</h2></div>
    {itens.length ? <ul className="portfolio-city-list">
      {itens.map((item) => <li key={item.chave}>
        <Link className="portfolio-dossier-item-button" href={item.destino}>
          <strong>{item.titulo}</strong><ChevronRight aria-hidden="true" size={18} />
        </Link>
      </li>)}
    </ul> : <p className="portfolio-empty">{vazio}</p>}
  </section>;
}

function Problema() {
  return <Painel titulo="Piloto indisponível">
    <p role="alert">Não foi possível consultar o banco do piloto. Tente novamente em instantes.</p>
    <div className="portfolio-problema-acoes">
      <TentarNovamente />
      <Link className="portfolio-outline-button" href="/piloto">Voltar à carteira</Link>
    </div>
  </Painel>;
}
