# Elite Research: conferência administrativa e rascunhos por fechamento

## Escopo isolado
Complemento do PR #151 (base preview/elite-research-20261223). Evita as quatro rotas/arquivos do PR #90 de conciliação diária. Adiciona /admin/relatorio-elite/research e um link no cadastro de operações existente. O admin mantém a única operação oficial; a tabela nova é um suplemento 1:1 por UUID, não uma nova fila de sinais. Não modifica as tabelas legadas nem a série pública.

## Fluxo
1. Admin/editor seleciona uma operação encerrada real, pelo número ou símbolo.
2. Confirma mercado, bolsa quando necessária, data civil de fechamento em São Paulo, unidade, resultado decimal, fonte e referência documental. Não usa traded_on, updated_at ou competência como data inferida. updated_at é apenas a versão da operação original.
3. A RPC valida papel, status, data, versão esperada e revisão esperada; trava a operação e grava a conferência e auditoria na mesma transação. Revisão anterior permanece no histórico. A evidência é privada e não é projetada na API pública. Uma alteração posterior da operação invalida a conferência para a prévia.
4. O relatório diário/semanal (segunda a domingo)/mensal filtra exclusivamente closed_on confirmado. Inclui somente sinais públicos na versão atual; exclui privados, desatualizados, inválidos e duplicados. Pips Forex, pontos por instrumento e mercado, valores monetários por moeda; percentuais por faixa, nunca somados.
5. Cobertura não certificada é sempre rascunho, inclusive quando a consulta está vazia. A consulta limitada valida contagem para impedir truncamento. Ainda não produz documento oficial nem envia WhatsApp. A publicação futura deve ter aprovação de cobertura e snapshot imutável com versão, compartilhado pelas 24 localizações.

## Segurança e aplicação
- SQL em supabase/review, propositalmente fora de migrations para impedir execução automática no projeto principal. Aplicar apenas após verificar tabela original, função is_elite_editor e banco isolado correto. Sem backfill.
- Dupla trava: variável ELITE_RESEARCH_FACTS_WRITE=true somente em Vercel Preview; no banco elite_research_settings.writes_enabled inicia false. Ativar esta configuração só em banco isolado, por operador autorizado, após testar permissões. Não ativar no Supabase de produção durante homologação.
- RLS staff-only para facts/revisions; view security_invoker; nenhuma concessão anon ou escrita direta authenticated. RPC security definer com search_path vazio, verificação de papel, actor auth.uid(), CAS e auditoria. A tabela de auditoria sobrevive à exclusão de uma operação original.
- O Supabase conectado à sessão identifica apenas projeto artigos, sem as tabelas elite_operations, elite_monthly_reports e profiles. Não executar a migration lá. A prévia web fica desativada para gravação por padrão; não alterar as env vars do projeto oficial.
- Registros fora da janela e registros legados sem fechamento comprovado não entram em diário/semanal. Não corrigir mergeStableEliteHistory nem reconcileMonthlyFromOperations nesta etapa.

## Testes
node --test tests/elite-research-periods.test.mjs: datas civis/ISO, timezone, virada semanal, compatibilidade e precisão da unidade, versões de microssegundos, separação de mercados e moedas, proteção de dados e cobertura desconhecida.
psql -d elite_research_test -v ON_ERROR_STOP=1 -f tests/elite-research-facts.pg.sql: somente banco descartável, fixture simula Elite e papéis, verifica RLS/grants, trava desativada, CAS, duas revisões, falha para ativo aberto e unidade errada, preservação de dados legados e histórico após exclusão. Workflow separado roda com Postgres efêmero, sem segredo do projeto.
Em homologação real, validar editor/admin autenticado, papel revisor, estado sem migration, banco de teste com fixture e versão desatualizada; verificar produção intacta. Tradução e documentos públicos dos recortes só após a certificação de cobertura.
