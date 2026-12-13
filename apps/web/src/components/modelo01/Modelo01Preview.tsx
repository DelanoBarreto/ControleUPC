"use client";

import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./Modelo01Preview.module.css";
import { descreverDiferencas, rascunhosIguais } from "./conflito";
import { funcoesPiloto } from "@/lib/piloto/rol";
import {
  salvarRascunhoRol,
  useRascunhoRol,
  type ContextoUpc,
  type RascunhoRol,
  type Responsavel
} from "./modelo01-rascunho";

const funcoes = funcoesPiloto;
const sugestaoId = "sugestao-dirigente";

export function Modelo01Preview({ contexto }: { contexto: ContextoUpc }) {
  const { carregando, rascunho } = useRascunhoRol(contexto);
  const { municipio, exercicio, codigoUpc, unidade } = contexto;

  return (
    <>
      <section className="portfolio-intro">
        <div>
          <h1>Modelo 01 · Rol de Responsáveis</h1>
          <p className="portfolio-dossier-unit">{codigoUpc} - {unidade}</p>
          <p className="portfolio-subtitle">{municipio} · Exercício {exercicio}</p>
        </div>
        <Link className="portfolio-outline-button" href={{ pathname: "/previa", query: { municipio, exercicio, upc: codigoUpc } }}>
          <ArrowLeft aria-hidden="true" size={17} /> Voltar ao dossiê
        </Link>
      </section>
      <p className="portfolio-context-note">Use apenas dados fictícios. O rascunho é guardado neste navegador.</p>
      {carregando ? <p role="status">Carregando rascunho…</p> : <EditorRol contexto={contexto} inicial={rascunho} />}
    </>
  );
}

export type ResultadoEditor = string | { conflito: { atual: RascunhoRol; adotar: () => void } } | undefined;

type ConflitoAberto = { atual: RascunhoRol; adotar: () => void; pendente: RascunhoRol; mensagem: string };

export function EditorRol({ contexto, inicial, gravar, somenteLeitura = false }: {
  contexto: ContextoUpc;
  inicial: RascunhoRol | null;
  gravar?: (dados: RascunhoRol) => Promise<ResultadoEditor>;
  somenteLeitura?: boolean;
}) {
  const [rascunho, setRascunho] = useState<RascunhoRol>(inicial ?? { responsaveis: [], revisado: false });
  const [edicao, setEdicao] = useState<Responsavel | null>(null);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");
  const { exercicio } = contexto;
  const [salvando, setSalvando] = useState(false);
  const bloqueio = useRef(false);
  const [conflito, setConflito] = useState<ConflitoAberto | null>(null);
  const painelConflito = useRef<HTMLHeadingElement>(null);
  const podeEditar = !somenteLeitura && !salvando && !conflito;
  const diferencas = conflito ? descreverDiferencas(conflito.atual, rascunho) : [];
  const botaoAdicionar = useRef<HTMLButtonElement>(null);
  const editadoId = useRef<string | null>(null);
  const edicaoAnterior = useRef<Responsavel | null>(null);

  // Ao fechar o formulário (salvar ou cancelar), devolve o foco ao botão que o abriu.
  useEffect(() => {
    if (edicaoAnterior.current && !edicao) {
      const botaoEditar = editadoId.current
        ? document.querySelector<HTMLButtonElement>(`[data-editar="${editadoId.current}"]`)
        : null;
      (botaoEditar ?? botaoAdicionar.current)?.focus();
    }
    edicaoAnterior.current = edicao;
  }, [edicao]);

  async function salvar(proximo: RascunhoRol, mensagem: string) {
    if (somenteLeitura || bloqueio.current) return;
    bloqueio.current = true;
    setSalvando(true);
    setErro("");
    setAviso("");
    try {
      if (gravar) {
        const resposta = await gravar(proximo);
        if (typeof resposta === "string") {
          setErro(resposta);
          return;
        }
        if (resposta) {
          if (rascunhosIguais(resposta.conflito.atual, proximo)) {
            // A outra pessoa gravou exatamente o mesmo conteúdo: não há o que escolher.
            resposta.conflito.adotar();
          } else {
            // Outra pessoa salvou antes: nada é gravado até o editor escolher.
            setConflito({ ...resposta.conflito, pendente: proximo, mensagem });
            return;
          }
        }
      } else {
        salvarRascunhoRol(contexto, proximo);
      }
      setRascunho(proximo);
      setEdicao(null);
      setAviso(mensagem);
    } catch {
      setErro("Não foi possível guardar o rascunho. Tente novamente.");
    } finally {
      bloqueio.current = false;
      setSalvando(false);
    }
  }

  useEffect(() => {
    if (conflito) painelConflito.current?.focus();
  }, [conflito]);

  function carregarVersaoAtual() {
    if (!conflito) return;
    conflito.adotar();
    setRascunho(conflito.atual);
    setEdicao(null);
    setAviso("Versão atual carregada. Suas alterações não salvas foram descartadas.");
    setConflito(null);
  }

  function manterMinhaVersao() {
    if (!conflito) return;
    const { pendente, mensagem } = conflito;
    conflito.adotar();
    setConflito(null);
    salvar(pendente, mensagem);
  }

  function abrirEditor(responsavel: Responsavel) {
    setAviso("");
    setErro("");
    editadoId.current = responsavel.id;
    setEdicao(responsavel);
  }

  function guardarResponsavel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!edicao) return;
    const campos = new FormData(event.currentTarget);
    const nome = String(campos.get("nome") ?? "").trim();
    const inicio = String(campos.get("inicio") ?? "");
    const fim = String(campos.get("fim") ?? "");
    if (!nome || inicio > fim) {
      setErro(!nome ? "Informe o nome do responsável." : "O fim do período deve ser igual ou posterior ao início.");
      return;
    }
    const registro = {
      ...edicao,
      nome,
      inicio,
      fim,
      funcao: String(campos.get("funcao")),
      ato: String(campos.get("ato") ?? "").trim()
    };
    const existente = rascunho.responsaveis.some((pessoa) => pessoa.id === registro.id);
    const responsaveis = existente
      ? rascunho.responsaveis.map((pessoa) => pessoa.id === registro.id ? registro : pessoa)
      : [...rascunho.responsaveis, registro];
    salvar({ responsaveis, revisado: false }, "Responsável salvo no rascunho.");
  }

  return (
    <>
      <div className={styles.feedback} aria-live="polite">
        {erro ? <p role="alert">{erro}</p> : aviso && <p>{aviso}</p>}
      </div>
      {conflito && (
        <section className={styles.conflito} role="alert" aria-labelledby="rol-conflito">
          <h3 id="rol-conflito" ref={painelConflito} tabIndex={-1}>Outra pessoa alterou este rascunho</h3>
          <p>Suas alterações ainda <strong>não foram salvas</strong> e continuam na tela.</p>
          {diferencas.length > 0 && <ul className={styles.diferencas}>{diferencas.map((frase) => <li key={frase}>{frase}</li>)}</ul>}
          <p>Escolha o que fazer:</p>
          <div className="portfolio-context-actions">
            <button className={`portfolio-outline-button ${styles.salvar}`} type="button" onClick={carregarVersaoAtual}>Carregar a versão atual</button>
            <button className="portfolio-outline-button" type="button" onClick={manterMinhaVersao}>Salvar a minha por cima</button>
          </div>
          <p className={styles.dica}>Carregar descarta o que você digitou. Salvar por cima substitui o que a outra pessoa gravou.</p>
        </section>
      )}
      {!gravar && !somenteLeitura && <section className="portfolio-dossier-next" aria-label="Sugestão de preenchimento">
        <div>
          <h2>Sugestão de demonstração</h2>
          <p>Alex Pessoa Exemplo · Dirigente máximo</p>
        </div>
        <button
          className="portfolio-outline-button"
          type="button"
          disabled={rascunho.responsaveis.some((item) => item.id === sugestaoId) || Boolean(edicao)}
          onClick={() => abrirEditor({
            id: sugestaoId, nome: "Alex Pessoa Exemplo", funcao: funcoes[0], inicio: `${exercicio}-01-01`,
            fim: `${exercicio}-12-31`, ato: "", origem: "sugestao"
          })}
        >
          Usar sugestão
        </button>
      </section>}
      {somenteLeitura && <p className={styles.consulta} role="note">Modo consulta: você pode ver o rascunho, mas não alterá-lo.</p>}
      <section className="portfolio-results" aria-labelledby="rol-responsaveis">
        <div className="portfolio-results-summary">
          <h2 id="rol-responsaveis" className="portfolio-result-count">Responsáveis cadastrados</h2>
          {!somenteLeitura && <button
            ref={botaoAdicionar}
            className="portfolio-outline-button"
            type="button"
            disabled={!podeEditar || Boolean(edicao)}
            onClick={() => abrirEditor({ id: crypto.randomUUID(), nome: "", funcao: funcoes[0], inicio: "", fim: "", ato: "", origem: "manual" })}
          >
            <Plus aria-hidden="true" size={17} /> Adicionar responsável
          </button>}
        </div>
        {rascunho.responsaveis.length ? (
          <ul className="portfolio-city-list">
            {rascunho.responsaveis.map((pessoa) => (
              <li className={styles.record} key={pessoa.id}>
                <div className="portfolio-record-name">
                  <strong>{pessoa.nome}</strong>
                  <span>{pessoa.funcao} · {formatarData(pessoa.inicio)} a {formatarData(pessoa.fim)}</span>
                  {pessoa.ato && <span>Ato de designação: {pessoa.ato}</span>}
                </div>
                <span className="portfolio-status working">{pessoa.origem === "manual" ? "Cadastro manual" : "Sugestão fictícia"}</span>
                {!somenteLeitura && <button aria-label={`Editar ${pessoa.nome}`} className="portfolio-outline-button" data-editar={pessoa.id} disabled={!podeEditar || Boolean(edicao)} onClick={() => abrirEditor(pessoa)} type="button">Editar</button>}
              </li>
            ))}
          </ul>
        ) : <p className="portfolio-empty">{gravar ? "Nenhum responsável cadastrado." : "Adicione um responsável ou use a sugestão para começar."}</p>}
        {edicao && (
          <form className={styles.form} key={edicao.id} onSubmit={guardarResponsavel}>
            <h3>Dados do responsável</h3>
            <div className={styles.fields}>
              <label className="portfolio-field"><span>{gravar ? "Nome do responsável" : "Nome fictício"}</span><input autoFocus name="nome" disabled={salvando} required maxLength={120} defaultValue={edicao.nome} /></label>
              <div className="portfolio-field">
                <label htmlFor="rol-funcao">Função</label>
                <select id="rol-funcao" name="funcao" disabled={salvando} defaultValue={edicao.funcao}>
                  {funcoes.map((funcao) => <option key={funcao}>{funcao}</option>)}
                </select>
              </div>
              <label className="portfolio-field"><span>Início do período</span><input name="inicio" disabled={salvando} type="date" required min={`${exercicio}-01-01`} max={`${exercicio}-12-31`} defaultValue={edicao.inicio} /></label>
              <label className="portfolio-field"><span>Fim do período</span><input name="fim" disabled={salvando} type="date" required min={`${exercicio}-01-01`} max={`${exercicio}-12-31`} defaultValue={edicao.fim} /></label>
              <label className="portfolio-field"><span>Ato de designação (opcional)</span><input name="ato" disabled={salvando} maxLength={100} defaultValue={edicao.ato} /></label>
            </div>
            <div className="portfolio-context-actions">
              <button className={`portfolio-outline-button ${styles.salvar}`} type="submit" disabled={salvando || Boolean(conflito)}>{salvando ? "Salvando…" : "Salvar no rascunho"}</button>
              <button className="portfolio-outline-button" type="button" disabled={salvando || Boolean(conflito)} onClick={() => { setEdicao(null); setErro(""); }}>Cancelar</button>
            </div>
          </form>
        )}
      </section>

      <section className="portfolio-dossier-next" aria-label="Revisão do Modelo 01">
        <div>
          <h2>Revisão do modelo</h2>
          <p>{rascunho.revisado ? (gravar ? "Modelo revisado." : "Revisado neste navegador.") : "Confira o rascunho antes de marcar como revisado."}</p>
        </div>
        {!somenteLeitura && <button
          className="portfolio-outline-button"
          type="button"
          disabled={!podeEditar || !rascunho.responsaveis.length || Boolean(edicao) || rascunho.revisado}
          onClick={() => salvar({ ...rascunho, revisado: true }, "Modelo 01 marcado como revisado.")}
        >
          Marcar como revisado
        </button>}
      </section>
    </>
  );
}

function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}
