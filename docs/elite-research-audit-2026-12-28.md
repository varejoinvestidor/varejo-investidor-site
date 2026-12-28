# Elite Research: reavaliação de 28/12/2026

## Observação de produção (leitura, sem mutações)
A página canônica /relatorio-elite contém o painel integrado. A rota anterior
/elite-research redireciona para ela. Consulta HTTP 200 à API pública
/api/elite/report, às 06:23 BRT, mostrou 74 competências no acervo 2018–2026.

Recorte de 2026: 10 competências disponíveis (agosto e outubro ausentes),
579 sinais nos resumos, +15.969,5 pips publicados nas escalas históricas,
+9,52 pontos de índice explicitamente identificados em setembro. Há 155
registros encerrados detalhados em três competências: janeiro (72),
novembro (51) e dezembro (32). As contagens dos resumos e dos detalhes
não são aditivas nem demonstram correspondência individual. Dezembro
continua aberto no calendário, mesmo quando as operações registradas
estão encerradas. Ausência de relatório não prova ausência de operações.

## Ajustes do presente PR
- Cobertura com denominador do calendário: ano selecionado = 12 meses;
  período mensal = 1; todo o histórico = intervalo entre primeira e última
  competência disponível. Não inventa resultados para lacunas.
- Contagem de detalhes N/D se não há registros disponíveis, sem mascarar
  zero de um resumo efetivamente publicado.
- Aviso independente de mês atual, no fuso America/Sao_Paulo.
- Explicação do filtro de mercado: afeta lista de ativos, não resultados.
- Tratamento de nomes de meses portugueses com variação de acento e espaços
  em reportMonth, sem imputar datas de encerramento.
- As novas mensagens existem nos 24 idiomas. Testes locais de projeção,
  cobertura, UTC/São Paulo, renderização e privacidade; não equivalem a
  testes visuais completos dos 24 idiomas nem ao CI remoto.

## Bloqueadores e recomendação
1. P0: verificar projeto Supabase de produção com acesso mínimo autorizado.
   O conector disponível não deu acesso ao projeto oficial; não executar
   migrações ou importações até verificar tabelas, RLS e permissões.
2. P0: separar fontes mensais consolidadas e fatos por operação; especificar
   cobertura e revisão. A reconciliação existente pode substituir o resumo
   de um mês por um conjunto parcial de operações. Preservar originais,
   não corrigir retroativamente símbolos ou recalcular pips legados sem
   evidência. Catalogar instrumentos com classe, moeda e tamanho de pip/tick.
3. P1: fechar o fluxo admin → fatos → revisão → publicação versionada.
   PRs 151 e 152 ainda abertos; PR 153 já integrou a página pública.
   Branch qa/elite-research-publication-20261223 incompleto (dependências
   ausentes no remoto), não o mesclar; rebase/reconciliação de escopo sobre
   a base atual antes de concluir os testes. Sem alteração em produção.
4. P1: gerar edições imutáveis diárias/semanais/mensais com datas de
   entrada/encerramento verificadas, ID, revisão, critérios e fonte; PDF
   próprio e link reproduzível por idioma. Impressão da página não equivale
   a uma edição. Compartilhamento WhatsApp não equivale à entrega automática.
5. P2: métricas por mercado com unidades próprias, filtros de data, símbolo,
   status e estratégia; incluir R, drawdown e taxa de acerto somente quando
   houver dados e metodologia suficientes. Revisar aliases (ex. GPB/USD,
   NDZ/JPY, EUR/PY), preservando o valor original.
6. P2: QA visual real em tema claro/escuro, 24 idiomas (especialmente RTL),
   celular/desktop, contraste, estados vazios, acessibilidade, PDF impressão.
   Refinar hierarquia, tipografia, gráficos, cores oficiais e personagens.
   Reduzir duplicação visual das áreas históricas na página canônica.
7. P2: câmbio com cotação, timestamp e fonte verificáveis; fallback manual
   informado. Metas simuladas na moeda escolhida, com dias operacionais
   configuráveis e sem promessa de retorno. Incorporar links educativos
   por idioma e revisar a disponibilidade das rotas.

## Critério para lançamento
Não declarar a integração de escrita, as edições, as rotinas de WhatsApp
ou a cobertura diária/semanal prontas antes de testes de ponta a ponta,
validação de dados oficiais e aprovação da publicação. Não alterar
produção, aplicar SQL ou fechar PRs paralelos nesta revisão.
