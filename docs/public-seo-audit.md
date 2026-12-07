# Auditoria técnica de busca do Varejo Investidor

## Achados confirmados no site público

1. **P1 — Canonical do relatório Elite.** A versão em português emitia `/en/relatorio-elite`; a versão hindi emitia `/en/elite-report-hi`, apesar de a URL oficial de cada uma estar no sitemap. A correção usa o mesmo mapa de rotas para canonical, hreflang, idioma do documento e sitemap.
2. **P1 — Sitemap e hreflang de plataformas.** O mapa público listava 478 URLs, incluindo exemplos que retornaram 404: `/fa/platforms/metatrader-5` e `/fil/platforms/metatrader-5`. Outras variantes têm texto principal em inglês. O sitemap e os alternates agora usam apenas versões com conteúdo principal traduzido, e as páginas acessíveis com fallback mantêm seu acesso e apontam para a canônica inglesa.
3. **P1 — Retornos do checkout.** `/sucesso` e `/cancelado` retornavam 200 sem noindex para o agente de teste. Agora emitem noindex/nofollow sem alternates e continuam fora do sitemap e disponíveis ao cliente; checkout, tráfego e permissões permanecem inalterados.
4. **P2 — Datas artificiais.** O sitemap publicado atribuía o horário de geração como modificação de páginas estáticas e hubs. A correção omite a data quando desconhecida e conserva a data registrada nos artigos.

## Depois da revisão

- Inspecionar a home, sinais, educação, serviços, artigos e o relatório em PT/EN/HI na propriedade Search Console; comparar a canônica declarada e a selecionada, conferir cobertura e confirmar os 404 resolvidos.
- Medir impressões, cliques e CTR por página e idioma com uma linha de base de 28 dias; medir separadamente cliques rumo aos canais e à página de planos.
- Avaliar Core Web Vitals em dispositivos móveis e realizar auditoria de links internos com prioridade para páginas de entrada e guias de mercados.
- Auditar os demais grupos para descobrir quais têm conteúdo substancialmente traduzido e URLs de fato correspondentes antes de ampliar hreflang. Os mercados precisam de verificação individual: há traduções e fallbacks, e a mesma canonical em português é emitida pelas rotas atuais.
- Avaliar o fluxo do seletor de idioma para visitas orgânicas sem cookie; preservar o idioma de links diretos e decidir alterações de UX separadamente.
- Manter admin, páginas de transação e o landing de WhatsApp fora do sitemap. O landing está expressamente marcado noindex no site; a alteração de política dependeria de uma decisão à parte.

Não houve mudança em produção, envio ao Search Console, nem medição de tráfego, posições ou indexação efetiva nesta auditoria.

Referências: [Google: canônicas](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [alternativas localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).
