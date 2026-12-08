# Busca e descoberta em respostas de IA: candidata do Varejo Investidor

## O que foi corrigido

- **Entrada orgânica e compartilhamento.** O visitante sem sessão, o leitor de QR code, os pré-visualizadores e os rastreadores recebem a página do link, sem detour obrigatório para `/idioma`. O endereço define o idioma, e a seleção voluntária continua disponível na navegação e em `/idioma`, com links que funcionam antes de o JavaScript carregar; o seletor interno do WhatsApp é independente. Entradas de checkout, admin e a marcação noindex preexistente do WhatsApp não foram reclassificadas.
- **Mercados.** Nos sete mercados em que o conteúdo principal tem versão em português e inglês, elas agora declaram canônicas próprias, hreflang recíproco e a mesma URL no Open Graph. As outras interfaces continuam acessíveis, mas o fallback de corpo em inglês não é anunciado como uma terceira tradução completa. FIIs permanece canônico apenas em português.
- **Ferramentas.** Ichimoku e Painel Global aparecem no sitemap em PT e EN e têm alternates recíprocos. Os demais grupos não foram promovidos a indexação em massa sem confirmar tradução do corpo da página. As descrições específicas de rota também alimentam a prévia social, inclusive quando a página fornece texto próprio.
- **Artigos.** Os hubs editoriais apontam para suas alternativas por idioma; o sitemap conserva o acervo editorial inequivocamente público e as datas reais de modificação e recebe do Publisher as publicações adicionais quando a leitura funciona. A fonte não depende de a seleção de idioma ser concluída. Datas visíveis nos artigos passam a ser marcadas com `time`. Organização e site têm IDs estáveis nos dados estruturados e o Publisher referencia a mesma organização.
- **Respostas úteis no corpo.** O guia de Ichimoku responde, em PT e EN, se a nuvem contém preços futuros. A resposta diferencia desenhar à frente de prever, orienta como conferir o gráfico e apresenta link para um exemplo com números e para o manual oficial do MetaTrader 5. Não foi adicionada marcação FAQ artificial.

## Validação e limites

- Produção antes da candidata: um visitante com user-agent móvel e sem cookies foi redirecionado de `/en/forex` e `/en/artigos` para `/idioma`. As mudanças desta candidata não foram publicadas.
- A suite `tests/public-seo.spec.ts` verifica HTML e metadados brutos, canônicas, alternates, sitemap, exclusões de indexação, artigos de contingência e paridade entre leitor móvel, Googlebot, WhatsApp e OAI-SearchBot.
- As mudanças permitem rastrear e interpretar o conteúdo com menos ambiguidades; não garantem indexação, posição no ranking, snippet ou citação por uma ferramenta de IA.

## Medição após publicação

1. Enviar o sitemap e inspecionar PT e EN de Forex, Ichimoku e artigos no Search Console; comparar canônica declarada e canônica escolhida e investigar divergências por rota.
2. Criar uma linha de base de 28 dias de impressões, cliques, CTR e páginas elegíveis; comparar com 28 dias após atualização sem atribuir sazonalidade à mudança. Separar, de forma agregada, cliques para o WhatsApp e aberturas de páginas de conversão.
3. Verificar em dispositivo móvel links compartilhados, tema claro/escuro, velocidade e estabilidade visual. Ampliar alternates somente quando novas traduções do conteúdo principal forem verificadas.
4. Nos próximos artigos, publicar resposta em texto, contexto quando os dados variam, fonte primária e data/período de referência explícitos; não criar blocos duplicados, claims promocionais ou instruções escondidas para IA.

## Referências oficiais

- [Google Search Central · Conteúdo para recursos de IA na busca](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google Search Central · Sites multilíngues](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [Google Search Central · Versões localizadas e hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google Search Central · Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google Search Central · Dados estruturados de artigos](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google Search Central · Identidade de organizações](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [OpenAI · Identificação de rastreadores de busca](https://developers.openai.com/api/docs/bots)
- [MetaTrader 5 · Cálculo do Ichimoku Kinko Hyo](https://www.metatrader5.com/en/terminal/help/indicators/trend_indicators/ikh)
