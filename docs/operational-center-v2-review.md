# Central operacional v2 | lote de revisão

O módulo segue sendo registro operacional passivo, não um segundo publicador. As rotas e os dados externos continuam independentes; nenhuma integração ou publicação é iniciada pelo código novo.

## Lote técnico

- Separa hora da consulta de última atualização registrada; paginação por aba com filtros no servidor e fallback somente se a RPC ainda não existe.
- Expõe chave, versão, titular autenticado, fase informada, próximo passo, impedimentos, prazos, prontidão e indicadores com amostras. Recorte vazio não comprova ausência real de operação. Relato/aceite/agendamento não são recibo nativo confirmado.
- Restringe reserva por recurso compartilhado e sessão; uma aba WhatsApp local exclusiva, outras abas de rede independentes quando comprovadas. Não libera tentativa incerta por expiração; exige conciliação nativa, mais cooldown por recurso. Configuração opcional de cota móvel de 24h, sem reset artificial de meia-noite; conserva cotas civis existentes.
- Conciliação de trabalhos por chave existente, versão atual e registro de origem/corte. Prévia executa as mesmas validações em subtransação revertida; aplicação exige digest idêntico e é atômica. Repetição de uma mesma operação é idempotente, divergência de versão/conteúdo bloqueia; não cria novos trabalhos, não atribui usuário/permite acesso e não publica. As observações de distribuição continuam no importador nativo, separadas do progresso dos trabalhos.
- Comunicação: atualizar o estado por identidade autorizada, registrar evidência, e comunicar apenas delta material por chave/revisão. Não há envio Slack automático. Atribuição operacional informada não equivale ao titular autenticado.

## Implantação controlada (não executar sem autorização separada)

1. Conferir projeto oficial e revisão das RPCs com leitura autenticada, inventário e digest/backup físico; gates fechados. Não utilizar credenciais de ambientes distintos. Usar apenas versões oficiais da migração anterior; checar `prosrc` e RLS/grants no alvo.
2. Homologar os dois scripts incrementais na ordem `20261231_operational_center_v2.sql`, `20261231_ops_reconcile.sql`, somente em fixture isolada, preservando os dados anteriores. QA nativo PostgreSQL 17 multi-sessão e Chromium desktop/mobile/RTL; testes de replay, CAS, limite, autorização, conflito e nenhum efeito externo.
3. Abrir revisão e validar deploy protegido. Em produção, aplicar lote único após autorização específica, gate SQL e app desligados. Conferir leitura do Admin, ambas páginas, estados, limite, indicadores, filtros e nenhum novo publicador.
4. Dados reais e identidades somente em arquivo privado. Confrontar versões exibidas com evidências do momento. Não alterar donos técnicos antes de autenticar titulares individuais e aprovar escopo restrito. Não compartilhar dados pagos/cliente/segredos ou links de convidados. Para conciliação autorizada, abrir temporariamente apenas os gates necessários, prévia/digest/evidência e readback por chave, fechar imediatamente e conferir revogação. Não converter relatos sem recibos em confirmados. Destinos sem identificador, timestamp ou conta oficial permanecem candidatos, não importados. Nunca reimportar carga inicial.
5. Rollback: desabilitar gate app (`VI_OPS_WRITE_ENABLED`, `VI_DISTRIBUTION_IMPORT_ENABLED`), executar `20261231_ops_v2_rollback.sql` autorizado, confirmar gates fechados e leitura, preservar auditoria e dados; revert de código se necessário. Não repetir migração cuja revisão já mudou. Nenhuma chave ou cron novo, n8n continua desabilitado.

Testes locais de TypeScript, modelo/SSR e contratos estáticos; o CI com PostgreSQL 17 real e Chromium verifica concorrência e navegador em ambiente descartável. Não usar produção como fixture.
