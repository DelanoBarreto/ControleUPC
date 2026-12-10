---
name: continuar-sistemas
description: Continue planned development work across Delano's VPS projects without stopping at every step. Use when resuming a system, following an existing development plan, or coordinating independent work while approvals or external dependencies are pending.
---

# Continuar sistemas

Mantenha o trabalho avançando nos sistemas de `/srv/projetos` até concluir as tarefas já autorizadas ou não haver outra tarefa segura e independente. Não peça que Delano diga “continue” entre etapas normais.

## Escolher o trabalho

1. Se Delano indicou sistema ou tarefa, comece por ela. Caso contrário, use o projeto da pasta atual. Se a sessão estiver na pasta `/srv/projetos`, leia `administracao-vps/ONDE-PARAMOS.md` e `administracao-vps/PLANO-MESTRE.md` para localizar as filas existentes.
2. No projeto escolhido, confirme pasta, branch e `git status -sb`; leia `AGENTS.md`, `CLAUDE.md` e o `README.md`, quando existirem. Consulte o arquivo de estado e plano que esses documentos indicarem. Não trate README antigo, plano proposto ou resumo do plano mestre como fonte mais recente que o estado do sistema.
3. Antes de alterar um repositório, siga a regra local de `git pull --ff-only`. Se o pull não puder avançar com segurança por mudanças locais, divergência ou conflito, preserve tudo, anote o bloqueio desse repositório e avalie outra tarefa em outro projeto. Nunca esconda, descarte ou inclua no seu trabalho alterações locais preexistentes.
4. Escolha a próxima tarefa pequena e executável que esteja prevista no plano ou seja necessária para entregar a tarefa autorizada. Respeite dependências e decisões registradas. Uma ordem entre sistemas marcada como proposta ou aguardando decisão não é autorização para impor essa ordem.

## Ciclo de continuidade

- Trabalhe numa tarefa até um resultado verificável, uma dependência real ou um limite de autorização. Dê atualizações curtas de progresso, sem interromper o trabalho para pedir confirmação rotineira.
- Se uma tarefa exigir aprovação, acesso do Delano, sudo, credencial, janela combinada ou mudança protegida (produção, banco, Supabase remoto, DNS, Coolify, custo ou serviço externo), prepare primeiro o plano concreto, impacto e reversão. Registre o que aguarda e o próximo passo. Não aplique a mudança nem interprete silêncio como autorização.
- Depois de registrar esse bloqueio, procure outra tarefa planejada e independente dentro do escopo autorizado, inclusive em outro sistema quando a solicitação for de orquestração entre sistemas. Não contorne uma aprovação dividindo a operação ou escolhendo outra ferramenta.
- Se houver erro de teste, conflito, divergência de estado ou mudanças locais que impeçam uma edição segura, investigue apenas o necessário para classificar o bloqueio. Se não resolver sem decisão ou risco, registre e avance para outra tarefa independente.
- Ao concluir cada etapa, atualize o arquivo de estado do próprio sistema com resultado, evidência, pendências e próxima ação. Atualize `PLANO-MESTRE.md` somente quando o resumo central realmente mudar. Mantenha arquivos de sistemas separados; nunca misture bancos, segredos ou mudanças entre eles.
- Não faça commit nem push sem pedido explícito. Não use comandos destrutivos nem exponha segredos. Execute verificações documentadas quando forem seguras e compatíveis com as instruções locais e a solicitação.
- Termine quando não houver outra tarefa segura e autorizada que possa avançar. Informe o que foi concluído, o que ficou aguardando Delano e o próximo passo independente disponível.

## Trabalho que deve sobreviver ao fechamento do VS Code

A skill não é um serviço em segundo plano e não consegue continuar depois que a sessão do agente termina. Para uma execução continuar quando o VS Code local fechar, o processo do agente e seus comandos longos precisam estar rodando na VPS dentro de uma sessão persistente do `tmux` (ou de um Remote Control já ativo), e a sessão do agente precisa continuar ativa.

- Confira `tmux ls` antes de iniciar. Reutilize a sessão ativa do mesmo sistema; não abra outra sessão concorrente na mesma pasta.
- Se o agente atual não estiver rodando numa sessão persistente da VPS, não prometa que fechar o VS Code manterá o agente trabalhando. Explique essa limitação e retome pela sessão remota apropriada antes de depender de execução desacoplada.
- `tmux` mantém o processo após desconexão do VS Code/SSH, mas não acorda um agente encerrado, não aprova ações e não impede limites de sessão ou de contexto. Ao reconectar, confira o processo real e o estado do Git antes de continuar.
- Siga também as regras de recursos compartilhados da VPS; não execute builds, E2E ou servidores de desenvolvimento em paralelo quando as instruções locais proibirem.
