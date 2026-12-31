# Central operacional: lote de revisão

Base de compatibilidade: main em d9cec8d e trabalho de checklist do PR #163 (inclui #164). Não aplicar os scripts de review automaticamente. /admin/distribuicao continua sendo o módulo nativo de distribuição; /admin/operacoes reúne a visão operacional. Nenhuma publicação ou chamada externa é executada por este lote.

## Ordem e segurança
1. Inventariar no projeto oficial (somente leitura): schemas, versões das RPCs, RLS/grants e chaves, contagem e digest das linhas legadas; conferir permissões reais e configuração de identidades dedicadas. Confirmar ausência de divergências/duplicatas nas chaves e identificar conflitos de formato/conta. Se a configuração não coincidir com as dependências revisadas, parar, adaptar o lote e repetir QA.
2. Em cópia descartável, reproduzir apenas as migrações que estiverem ausentes, na ordem observações, acesso editorial, inventário de vídeo, guarda de produção (arquivos de 20261228; conferir as pré-condições no catálogo). O script 20261230_operational_center.sql depende delas. Schema vi_ops novo, sem acesso direto de clientes; RPCs verificam autenticação e escopo. Não reexecutar cegamente nem modificar rows preexistentes.
3. Novo gate SQL começa desabilitado; app exige adicionalmente VI_OPS_WRITE_ENABLED=1 para ações. Nunca habilitar esses gates em produção sem aprovação. Endpoint n8n retorna 503 em todo caso. O PR usa branch review/** (desativada no vercel.json atual).
4. Identificar UUIDs reais das contas dedicadas, contas de rede e origem de cada trabalho; não inventar UUIDs, recibos, datas ou histórico. Usar preview do importador, digest exato aprovado e chave estável; conflito é impedimento, não sobrescrita.
5. Rollback operacional: desabilitar gate de app e executar script de rollback revisado apenas no ambiente autorizado. Revoga mutações, preserva dados e leitura. Reverter código se necessário. Não apagar tabelas nem registros históricos. Se a migração falhar dentro da transação, rollback transacional.

## Testes locais (somente fixture)
- `node --import tsx --test tests/operations-center.test.ts tests/distribution-panel.test.ts tests/distribution-video-checklist.test.ts tests/editorial-policy.test.ts src/publisher/admin/workspace.test.ts`
- `npx --no-install tsc --noEmit --incremental false`
- PostgreSQL 17 descartável no loopback, database **ops_fixture**: `VI_OPS_TEST_DATABASE_URL=postgresql://...@127.0.0.1:5432/ops_fixture node --test tests/operations-center.pg.test.mjs`. O test rejeita endereço ou nome de banco não descartável. Inclui migrações nativas, comparação da base legada, RLS/grants, escopo por identidade, replay exato, preview e importação, dependência/loop, aprovação, transferência/aceite, concorrência, quota, reservas incertas, rollback.
- Gerar CSS Tailwind e executar browser conforme .github/workflows/operations-center-qa.yml. Chromium testa markup real do componente, detalhes, 390/1280px, temas, RTL, gates e matriz de recibos. Isso não substitui teste e2e autenticado contra clone do projeto oficial.

## Limites conhecidos antes de produção
- A identidade legada de observação usa rede/conta/idioma/edição/parte; formato não está na chave. Inventário vídeo usa edição/rede. A matriz não fabrica destinos; mostra conflito como incerto. Variantes ainda precisam de inventário confiável e, se necessário, migração específica aprovada da chave legada.
- Eventos de trabalho, métricas e registro de notificações são internos; não são envio Slack, evidência de publicação, sync externo ou conversão medida. Rotinas são templates desabilitados (não executores); calendário agrupado por dia/operador, fuso de exibição IANA e fuso original por rota. Sem automação n8n ou fluxo de publicação.
- Não há cópia de conteúdo de artigos, dados de clientes, financeiro, segredos ou binários. Trabalhos privados são direção-only; acesso adicional exige desenho e validação de ACL real. As permissões de módulos existentes não foram expandidas.
- Homologação real depende do acesso ao catálogo oficial e ambiente isolado com identidades autorizadas, reconciliando IDs e evidências nativas antes de qualquer migração/deploy.
