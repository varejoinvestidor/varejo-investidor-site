# Central operacional v3 | foco operacional e prontidão global

Base: versão 2 integrada. Esta revisão não modifica registros, cotas, rotas, permissões, recibos ou os estados de origem. Não inclui credenciais ou inventários reais. O Admin continua sendo o registro passivo; não existe publicador ou cron novo.

## Melhorias

- Foco operacional do recorte inteiro: abertos, vencem hoje (São Paulo), atrasados, sem atualização por 48 h, sem evidência, concluídos e pausados/cancelados. Abertos sem prazo têm contador próprio. As categorias podem se sobrepor; não somar. Os filtros são aplicados antes da paginação e a chave exata abre o registro, sem ampliar a visibilidade.
- Prioridade dos trabalhos abertos antes dos encerrados, com ordenação estável. Subtarefas contabilizadas no conjunto visível, não apenas na página. Estados de prazo, progresso e evidência não são inferidos.
- Prontidão de 0–24 h e 24–48 h computada no servidor antes do limite de 100 destinos. Considera estado efetivo, titular, conta, janela, aprovação, SHA exato, transferência e impedimento. Não assegura que uma sessão esteja livre, nem que a publicação seja possível. N/D sem registro.
- Filtros da distribuição usam o mesmo estado efetivo da interface: reserva presente vira reservado; reserva expirada ou conflito exige conciliação, nunca gera reenvio. Recuperação prioriza incertezas e prazo registrado. Calendário começa pelas janelas futuras; matriz mantém chave canônica e recibos independentes.
- Direção vê a cobertura de rotas formais por destino previsto e vínculos de módulos individuais, sem confundir ausência de configuração com ausência de trabalhos ou de publicações.
- O banco v3 é uma RPC somente leitura, com os mesmos controles nativos de visibilidade do v2, sem DDL em tabelas ou alteração de grants existentes. Fallback v2/v1 apenas se a RPC não existir; não contorna falhas de permissão. Em schema anterior, os filtros de foco são indisponíveis e isso é mostrado explicitamente.
- O rótulo de gate OFF é apenas “Somente leitura”, sem implicar que a instalação de produção seja ambiente de homologação.

## Validação isolada

- PostgreSQL 17 real, fixture disposable: gate fechado, revisão divergente rejeitada, 65 tarefas concluídas não escondem abertas, foco por chave e paginação, permissão de agente e subtarefas privadas, 110 destinos posteriores não ocultam prontidão futura, estado efetivo de reserva/incerteza, ausência de escrita, rollback que mantém v2.
- Modelo e SSR: 33 testes; Chromium: 5 suítes (mobile 390px, desktop, claro/escuro, RTL e navegação). Teste de TypeScript sem emissão. Nenhum dado real usado.
- O CI de PR repete os testes PostgreSQL dedicados e os testes existentes de RLS, concorrência, UI e ações. Uma revisão de produção exige confirmar o SHA e estado do banco, gates fechados e autorização explícita.

## Aplicação/rollback

1. Conferir a versão funcional v2 real no projeto oficial e preservar snapshot/backup existente. Homologar a migração do novo RPC em base isolada e aguardar CI.
2. Após autorização específica, executar exclusivamente `20270101_ops_snapshot_v3.sql`; aborta se corpo de v2 divergir das duas variantes byte a byte já revisadas (LF e CRLF) ou gate estiver aberto. O app v2 segue funcional.
3. Validar contagens de recortes com identidades distintas, dimensões mobile e ausência de efeitos externos. O app v3 também funciona com v2 antigo, mas informa limitações.
4. Para rollback da revisão, após autorização use `20270101_ops_snapshot_v3_rollback.sql`; apenas a nova RPC é removida. A aplicação recua à v2 sem perder registros. Nenhuma ativação de n8n ou publicação.
