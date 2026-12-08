# Varejo Investidor: validação e medição pós-auditoria

- Verificar em homologação Formiga/Lobo em PT, FR e ES com sessão nova. O evento mede um clique de saída; não comprova inscrição no WhatsApp.
- Eventos de saída: `whatsapp_formiga_outbound`, `whatsapp_lobo_outbound`, `elite_checkout_outbound_brl`, `elite_checkout_outbound_usd_0` a `_3`. Contabilizar por rota, idioma e sessão no coletor existente. Comparar com confirmação do provedor em separado; não contar clique como pagamento.
- Verificar os quatro totais Lastlink à vista em Research, Serviços e Parcerias. Não concluir checkout em teste.
- Coletar, por rota e dispositivo, p75 de LCP, INP e CLS com tráfego real quando a fonte de dados estiver disponível. Não usar o tempo de compilação ou os números do navegador de teste como métricas de usuário real. Comparar Home, Research, Serviços, Artigos e Canais WhatsApp antes/depois com janela e volume equivalentes.
- Cruzar invocações, transferência e consumo recente da Vercel com egress do Supabase; não mudar plano com base em um único dia. Nenhum coletor novo, alteração de plano ou esquema de banco nesta entrega.
- Não modificar fontes do Supabase nesta etapa. A seção de acervo deve continuar informando que dados históricos não são leitura ao vivo.
