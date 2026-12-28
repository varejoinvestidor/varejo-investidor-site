# Auditoria somente leitura de outboxes n8n

Exportar as tabelas nativas existentes em CSV, selecionando a opção de colunas de sistema (id, createdAt, updatedAt). Não criar qualquer nova fila. Guardar os CSVs fora do Git; podem conter textos editoriais, contas, IDs e referências de mídia.

```sh
python3 -m unittest discover -s ops/vi-outbox -v
python3 ops/vi-outbox/audit_outbox.py --threads /local/threads.csv --facebook /local/facebook.csv --as-of 2026-12-28T06:35:00-03:00 > /local/conciliacao.json
```

O JSON não contém texto, URLs, IDs das redes, caminhos de mídia nem identificadores lógicos das edições. Contém ID numérico de registros, estado, idioma e ação recomendada; não publicar o relatório. O relatório corresponde ao instante da exportação e não confirma a publicação diretamente no provedor. Uma conta com tentativa incerta, lane indisponível ou duplicidade é bloqueada no preflight. Vencidos, retidos e rascunhos nunca são candidatos automáticos. A lista de preflight é apenas para revisão manual e não libera publicação. Horário explícito com fuso é obrigatório para evitar data ambígua.

Antes de retomar o dispatcher, reconciliar por leitura no provedor qualquer tentativa incerta, revisar validade e autorização, confirmar o limite do destino, provar CAS concorrente em homologação e testar uma única entrega autorizada. Não usar scripts de auditoria para alterar dados nem excluir mídia.
