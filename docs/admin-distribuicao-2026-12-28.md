# Distribuição e acompanhamento · Administração (homologação)

Pedido 28/12: acompanhar tudo que foi publicado, falhas, redes, formatos, Stories e vídeos. A rota proposta é **/admin/distribuicao**, no menu Publicação e conteúdo, somente direção (role admin com visão Equipe). Este painel não publica, não reabre janelas, não repete tentativa incerta, não cria cron, não opera a Tela 2, não muda n8n/Muse nem apaga mídia.

## Auditoria e limites de integração

- Base main 7acf8c4aaf8c16a42a59026edb4f8c21e42d3e82. O inventário social existente registra perfis/seguidores e uma referência pública por perfil, não histórico por publicação; Saúde das conexões não testa a rota de envio; Agendamentos é do Publisher. Mantidos independentes.
- PR #159 auditou as duas outboxes nativas em CSV, offline, sem nova fila. A saída sanitizada contém estados, achados e IDs de linha, mas não a chave lógica, a conta nem o permalink de cada registro. Logo NÃO se converte aquela soma em confirmação no destino nem se atribui formato/tempo inexistente. O painel oferece prévia local desse JSON, com contagem de posts, respostas e lanes separadas e falhas/preflight. Não envia nem persiste a auditoria bruta.
- A mudança proposta não altera PR #159, #160 ou tabelas Elite. Há sobreposição pequena e intencional de navegação em access.ts/workspace.ts com PRs históricos #82/#132/#133, cujas áreas já constam na base; manter os dois acréscimos desta mudança ao conciliar. Não mesclar PRs antigos às cegas.
- Consulta Publisher existente oferece contagem atual dos registros de artigo por estado, independentemente do período e do histórico multicanal; não conta arquivo estático nem certifica URL pública. Inventário existente é referenciado, não somado às entregas.
- Nenhum número de postagem é inventado. Sem projeção aplicada/alimentada, aparece N/D. Nenhum dado real, CSV interno, mídia, texto editorial, chave de API, membro ou credencial foi inserido no Git.

## Modelo passivo / recibos

O único estado operacional continua na Central/outbox/rota nativa. A migração **supabase/review/20261228_distribution_observations.sql** adiciona somente um registro de observações append-only, configuração de escrita OFF e uma visão de leitura na conta autenticada comum. Não é fila concorrente: não contém payload de publicação, nem comandos, lease operacional, token, cron ou gatilho de distribuição. A chave de edição é estável para cada rede × conta × idioma × edição, com índice de parte explícito. Todas as partes da edição têm o mesmo edition_at (data/hora do slot real; não usar observação como hora inventada). Observe e preserve timestamps exatos, fuso IANA da operação ou null N/D. Uma edição Threads 1+4 possui cinco partes, e a confirmação integral exige as cinco com recibos comprovados. A edição histórica de um post isolado tem uma parte somente quando comprovada; part_count null se desconhecida.

- Recebido da API = accepted; n8n CSV verified completo = receipt_recorded (não reverificado). Confirmed requer observação nativa do destino ou leitura do provedor e ID/link do post ou hash opaco de comprovante visual, timestamp verificado <= timestamp observado. N/D quando falta evidência. Nunca confirmar por mero upload, pacote entregue ao Muse, render, agendamento, teste sintético, retorno aceito ou inferência.
- Estado falhou, retido, incerto ou vencido exige motivo enumerado. A visão seleciona última observação de cada chave mesmo quando o horário foi reagendado; conflito de estado, recibos diferentes, reutilização de recibo em chaves distintas, metadado canônico ou quantidade de partes conflituosa bloqueiam contagem. Não há reenvio automático. Revisar evidência na fonte; conflitos permanecem visíveis, sem "limpar" histórico. Correções de conflitos precisam de resolução auditada posterior, não exclusão silenciosa.
- Dados privados Harpia: apenas WhatsApp PT (conta interna whatsapp-harpia-pt), topic_key private-routine, referências de edição/origem/recibo SHA-256 opacas; sem URLs, conteúdo, sinais, nomes, telefones, print, P&L, dados de grupo ou membro. Hash a partir de referência opaca não sensível, preserve comprovantes na origem privada. Não hash de telefone ou outro dado identificável. Demais destinos: registrar só conta autorizada, idioma, chaves canônicas, classificação, timestamp e ID/link público validado. Contas não presentes no inventário ficam identificadas como "conferir cadastro", nunca criar conta pelo idioma.
- Apenas metadados por estado; etapas em segundos informadas (não inferir de datas ausentes), lock_state é estado observado, não trava ativa. N/D se indisponível; mediana e P90 por amostra. Contagem por estado/rede/formato e históricos de dia civil BRT, data local visível, filtros por destino e causa. Uma consulta SQL somente leitura agrega todo o período e pagina 12 edições, preservando as partes irmãs mesmo fora do recorte quando divergentes; cada KPI é do filtro completo, não da página. Resposta inconsistente permanece N/D. O SQL descartável inclui 6.001 Stories sintéticos e paginação de última edição para demonstrar que não há corte de 5.000. Para volume de 100 conteúdos/30 min e 90 dias, homologar ≥100k observações e medir latência/planos antes da expansão; não confundir volume simulado com vazão real.

## Ingestão assistida, sem disparo

A versão de revisão sempre permite colar um manifesto JSON sanitizado na prévia do navegador. No código e no banco escrita está OFF por padrão; importação somente após autorização independente, preflight, homologação e ativação dos **dois gates** (VI_DISTRIBUTION_IMPORT_ENABLED=1 na aplicação e import_enabled true na tabela de configuração, não há botão para ativar). Servidor exige sessão role admin + visão Equipe; SQL reforça RLS, privilege, gate, validação estrita de chaves, tipos, formatos, timestamps, privacidade e comprovante. Evidência de conta/destino deve ser conferida pelo operador no registro original. Cliente só envia manifesto sanitizado depois de revisão explícita do operador. RPC aceita 1–250 observações, sem UPDATE/DELETE, replay exato não grava, mesmo source_ref/source/observed_at com conteúdo diferente rejeita o lote integral. Não enviar novamente resposta incerta sem conciliar. O painel nunca chama APIs de publicação.

Esquema VI-distribution-observations-v1, exemplo **sintético somente para teste local**:

    {
      "schema":"VI-distribution-observations-v1",
      "records":[{
        "network":"threads","account_key":"threads-pt","locale":"pt","level":"lobo",
        "format":"image","edition_key":"fixture-edition","topic_key":"fixture-qa",
        "part_index":1,"part_count":5,"part_type":"root",
        "edition_at":"2026-01-01T10:30:00.000Z","local_tz":"America/Sao_Paulo",
        "observed_at":"2026-01-01T10:40:00.000Z","verified_at":null,
        "environment":"tela2","status":"scheduled","reason":"none","evidence":"none",
        "receipt_id":null,"permalink":null,"source":"central","source_ref":"fixture-obs-1",
        "visibility":"public","attempts":null,"lock_state":"nd","approval":"yes",
        "prepare_seconds":null,"reserve_seconds":null,"send_seconds":null,"receipt_seconds":null
      }]
    }

A cada grade existente, gerar observações a partir do mesmo manifesto/recibo da operação (um identificador de origem estável por parte; observed_at muda em atualizações legítimas). Não criar rotina nova. n8n permanece pausado; quando houver CSV disponível, PR #159 produz diagnóstico offline e a correspondência de identidade/conta/formato/recibo exige conferência manual antes de transformar em observação. Muse envia recibo independente ao operador; "enviado ao Muse" não é confirmado na rede. Os adaptadores automáticos de fontes/credenciais e o backfill do histórico não foram ligados nesta revisão. Precisam de aprovação explícita e revisão de identidade/cobertura por fonte antes de ativar, sem reconectar n8n. Sem uso de service_role pelo app.

## Pré-execução homologação

- Projeto oficial deve ser verificado (não o projeto artigos do conector). Confirmar public.profiles, public.is_publisher_admin(), RLS existente, privilégios e Postgres ≥15 (security_invoker); backup/snapshot autorizado. A migração é deliberadamente aditiva em pasta review e não foi aplicada. Não rodar automaticamente nem executar em produção.
- SQL descartável: script tests/distribution-observations.pg.sql, role admin/editor/anon, gate OFF, idempotência, erro atômico, evidências inválidas, conflitos e metadados privados, agregação de 6.001 Stories e paginação. Teste de rota real sem autenticação, componente responsivo com dados sintéticos e checagem TS no workflow isolado. Os testes não provam o login/recibo do ambiente real autenticado; validar a prévia com conta de homologação e Supabase descartável. Confirmar build, tema claro/escuro, 390 px, filtros, dados importados, histórico em 24 idiomas de site e 22 idiomas de canais, exportações sem dados privados, desempenho e revisão independente antes de deploy. Rede adicional exige conta oficial comprovada.
- Rollback operacional: desligar ambos gates (não apagar histórico), ocultar/retirar a rota via reversão autorizada e preservar observações para auditoria. Nenhuma reversão destrutiva desta revisão.
- Não mesclar, ativar gate ou fazer deploy de produção até ordem posterior expressa; branch qa não habilitada em vercel.json. DDL, importação de histórico e validação autenticada real continuam separados.
