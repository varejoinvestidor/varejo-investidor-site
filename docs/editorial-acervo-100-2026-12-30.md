# Revisão do acervo fixo: 100 versões em 20 idiomas

Data: 30/12/2026. Base: `d9cec8d72efcc3bb6d0f867886cd3c52a84a09fc`.

Escopo: cinco temas já existentes (Bitcoin, ciclos econômicos, dólar, ETF e ações, Forex/ouro/petróleo), 20 idiomas. EN, ES e HI foram excluídos para evitar sobreposição com os PRs #126 e #176 e o lote EN anterior. Nenhum registro de Publisher/Supabase, URL, data, status, capa, título editorial ou link foi alterado.

## Resultado do QA estático

- 100 títulos e 100 descrições SEO revisados, escritos no idioma da versão.
- 100/100 arquivos/identidades editoriais dos artigos preservadas; 20 arquivos JSON.
- 300 tabelas idênticas às originais, retangulares, distribuídas no corpo; nenhuma como último bloco.
- 100/100 com leitura entre 9 e 16 minutos (mesmo algoritmo do site, 210 palavras/min e segmentação para ZH/JA/TH).
- 46 artigos com correções em blocos do corpo: 60 blocos reescritos e 13 avisos redundantes removidos em AR.
- 22 resumos públicos, 43 legendas de capa e 29 textos alternativos revistos. 65 artigos receberam correções além do SEO.
- Revisão cambial: nenhum BRL nas 300 tabelas; valores hipotéticos locais mantidos. Exemplos brasileiros explicitamente contextualizados mantidos. Resumos com moeda divergente da cena foram corrigidos, sem mudanças nos números. O teor de enxofre do petróleo foi corrigido em 11 traduções, além de termos técnicos de crédito, custódia e diversificação.
- Fontes e links de origem preservados; sintaxe https verificada, sem auditoria externa de cada URL.
- Sem homologação em produção, sem confirmação de renderização mobile/RTL, sem leitura humana integral de todos os 100 corpos. O validador legado scripts/contingency/verify.mjs exige o mesmo número de blocos de PT; 30 dos 100 registros já divergiam dessa regra na base, anteriores a este PR. Este QA compara com a versão exata existente e valida a integridade de elementos estruturais (tabelas, cabeçalhos, figuras, listas, cenas), não altera o validador legado.

## Por idioma

| Idioma | Artigos | Tabelas | Leitura após revisão | Blocos reescritos | Avisos removidos | Resumos | Legendas | Alt |
|---|---:|---:|---|---:|---:|---:|---:|---:|
| Francês (fr) | 5 | 15 | 12–14 min | 3 | 0 | 1 | 4 | 4 |
| Alemão (de) | 5 | 15 | 10–12 min | 5 | 0 | 1 | 0 | 0 |
| Italiano (it) | 5 | 15 | 11–13 min | 5 | 0 | 1 | 0 | 0 |
| Árabe (ar) | 5 | 15 | 10–11 min | 1 | 13 | 1 | 5 | 0 |
| Persa (fa) | 5 | 15 | 11–13 min | 0 | 0 | 1 | 5 | 0 |
| Urdu (ur) | 5 | 15 | 12–14 min | 0 | 0 | 1 | 5 | 0 |
| Bengali (bn) | 5 | 15 | 9–10 min | 4 | 0 | 5 | 5 | 5 |
| Turco (tr) | 5 | 15 | 9–10 min | 6 | 0 | 1 | 2 | 3 |
| Russo (ru) | 5 | 15 | 9–11 min | 7 | 0 | 4 | 5 | 5 |
| Indonésio (id) | 5 | 15 | 9–11 min | 7 | 0 | 1 | 2 | 2 |
| Vietnamita (vi) | 5 | 15 | 12–16 min | 1 | 0 | 1 | 0 | 0 |
| Tailandês (th) | 5 | 15 | 11–15 min | 9 | 0 | 0 | 5 | 5 |
| Tagalo (tl) | 5 | 15 | 10–12 min | 0 | 0 | 1 | 0 | 0 |
| Chinês (zh) | 5 | 15 | 10–12 min | 2 | 0 | 0 | 0 | 0 |
| Japonês (ja) | 5 | 15 | 13–15 min | 2 | 0 | 0 | 0 | 0 |
| Coreano (ko) | 5 | 15 | 9–9 min | 7 | 0 | 0 | 5 | 5 |
| Polonês (pl) | 5 | 15 | 9–11 min | 1 | 0 | 0 | 0 | 0 |
| Hebraico (he) | 5 | 15 | 9–9 min | 0 | 0 | 1 | 0 | 0 |
| Ucraniano (uk) | 5 | 15 | 9–11 min | 0 | 0 | 1 | 0 | 0 |
| Malaio (ms) | 5 | 15 | 10–12 min | 0 | 0 | 1 | 0 | 0 |

## Controle individual

O identificador abaixo é a chave interna de tradução, não a URL pública canônica. O caminho público existente é mantido.

| Idioma | Chave | Min antes/depois | Tabelas | SEO | Blocos revistos | Repetições removidas |
|---|---|---|---:|---|---:|---:|
| fr | bitcoin-liquidity-risk | 13/13 | 3 | OK | 0 | 0 |
| fr | economic-cycles-retail | 12/12 | 3 | OK | 1 | 0 |
| fr | dollar-global-markets | 14/14 | 3 | OK | 0 | 0 |
| fr | etfs-global-wealth | 12/12 | 3 | OK | 1 | 0 |
| fr | forex-gold-oil | 14/14 | 3 | OK | 1 | 0 |
| de | bitcoin-liquidity-risk | 10/10 | 3 | OK | 0 | 0 |
| de | economic-cycles-retail | 11/11 | 3 | OK | 1 | 0 |
| de | dollar-global-markets | 12/12 | 3 | OK | 2 | 0 |
| de | etfs-global-wealth | 11/11 | 3 | OK | 1 | 0 |
| de | forex-gold-oil | 12/12 | 3 | OK | 1 | 0 |
| it | bitcoin-liquidity-risk | 11/11 | 3 | OK | 0 | 0 |
| it | economic-cycles-retail | 11/11 | 3 | OK | 1 | 0 |
| it | dollar-global-markets | 13/13 | 3 | OK | 2 | 0 |
| it | etfs-global-wealth | 11/11 | 3 | OK | 1 | 0 |
| it | forex-gold-oil | 13/13 | 3 | OK | 1 | 0 |
| ar | bitcoin-liquidity-risk | 10/10 | 3 | OK | 1 | 1 |
| ar | economic-cycles-retail | 10/10 | 3 | OK | 0 | 2 |
| ar | dollar-global-markets | 11/11 | 3 | OK | 0 | 1 |
| ar | etfs-global-wealth | 11/10 | 3 | OK | 0 | 7 |
| ar | forex-gold-oil | 11/11 | 3 | OK | 0 | 2 |
| fa | bitcoin-liquidity-risk | 11/11 | 3 | OK | 0 | 0 |
| fa | economic-cycles-retail | 12/12 | 3 | OK | 0 | 0 |
| fa | dollar-global-markets | 13/13 | 3 | OK | 0 | 0 |
| fa | etfs-global-wealth | 11/11 | 3 | OK | 0 | 0 |
| fa | forex-gold-oil | 13/13 | 3 | OK | 0 | 0 |
| ur | bitcoin-liquidity-risk | 12/12 | 3 | OK | 0 | 0 |
| ur | economic-cycles-retail | 13/13 | 3 | OK | 0 | 0 |
| ur | dollar-global-markets | 13/13 | 3 | OK | 0 | 0 |
| ur | etfs-global-wealth | 12/12 | 3 | OK | 0 | 0 |
| ur | forex-gold-oil | 14/14 | 3 | OK | 0 | 0 |
| bn | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| bn | economic-cycles-retail | 9/9 | 3 | OK | 1 | 0 |
| bn | dollar-global-markets | 10/10 | 3 | OK | 2 | 0 |
| bn | etfs-global-wealth | 9/9 | 3 | OK | 0 | 0 |
| bn | forex-gold-oil | 10/10 | 3 | OK | 1 | 0 |
| tr | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| tr | economic-cycles-retail | 9/9 | 3 | OK | 2 | 0 |
| tr | dollar-global-markets | 10/10 | 3 | OK | 2 | 0 |
| tr | etfs-global-wealth | 9/9 | 3 | OK | 1 | 0 |
| tr | forex-gold-oil | 10/10 | 3 | OK | 1 | 0 |
| ru | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| ru | economic-cycles-retail | 10/10 | 3 | OK | 2 | 0 |
| ru | dollar-global-markets | 11/11 | 3 | OK | 2 | 0 |
| ru | etfs-global-wealth | 9/9 | 3 | OK | 2 | 0 |
| ru | forex-gold-oil | 10/10 | 3 | OK | 1 | 0 |
| id | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| id | economic-cycles-retail | 10/10 | 3 | OK | 2 | 0 |
| id | dollar-global-markets | 11/11 | 3 | OK | 2 | 0 |
| id | etfs-global-wealth | 9/9 | 3 | OK | 2 | 0 |
| id | forex-gold-oil | 11/11 | 3 | OK | 1 | 0 |
| vi | bitcoin-liquidity-risk | 12/12 | 3 | OK | 0 | 0 |
| vi | economic-cycles-retail | 14/14 | 3 | OK | 0 | 0 |
| vi | dollar-global-markets | 16/16 | 3 | OK | 0 | 0 |
| vi | etfs-global-wealth | 13/13 | 3 | OK | 0 | 0 |
| vi | forex-gold-oil | 15/15 | 3 | OK | 1 | 0 |
| th | bitcoin-liquidity-risk | 13/13 | 3 | OK | 1 | 0 |
| th | economic-cycles-retail | 13/13 | 3 | OK | 2 | 0 |
| th | dollar-global-markets | 15/15 | 3 | OK | 2 | 0 |
| th | etfs-global-wealth | 11/11 | 3 | OK | 3 | 0 |
| th | forex-gold-oil | 14/14 | 3 | OK | 1 | 0 |
| tl | bitcoin-liquidity-risk | 10/10 | 3 | OK | 0 | 0 |
| tl | economic-cycles-retail | 10/10 | 3 | OK | 0 | 0 |
| tl | dollar-global-markets | 12/12 | 3 | OK | 0 | 0 |
| tl | etfs-global-wealth | 10/10 | 3 | OK | 0 | 0 |
| tl | forex-gold-oil | 11/11 | 3 | OK | 0 | 0 |
| zh | bitcoin-liquidity-risk | 11/11 | 3 | OK | 0 | 0 |
| zh | economic-cycles-retail | 11/11 | 3 | OK | 0 | 0 |
| zh | dollar-global-markets | 12/12 | 3 | OK | 0 | 0 |
| zh | etfs-global-wealth | 10/10 | 3 | OK | 1 | 0 |
| zh | forex-gold-oil | 12/12 | 3 | OK | 1 | 0 |
| ja | bitcoin-liquidity-risk | 13/13 | 3 | OK | 0 | 0 |
| ja | economic-cycles-retail | 14/14 | 3 | OK | 0 | 0 |
| ja | dollar-global-markets | 15/15 | 3 | OK | 0 | 0 |
| ja | etfs-global-wealth | 13/13 | 3 | OK | 1 | 0 |
| ja | forex-gold-oil | 15/15 | 3 | OK | 1 | 0 |
| ko | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| ko | economic-cycles-retail | 9/9 | 3 | OK | 2 | 0 |
| ko | dollar-global-markets | 9/9 | 3 | OK | 2 | 0 |
| ko | etfs-global-wealth | 9/9 | 3 | OK | 2 | 0 |
| ko | forex-gold-oil | 9/9 | 3 | OK | 1 | 0 |
| pl | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| pl | economic-cycles-retail | 10/10 | 3 | OK | 0 | 0 |
| pl | dollar-global-markets | 11/11 | 3 | OK | 0 | 0 |
| pl | etfs-global-wealth | 9/9 | 3 | OK | 0 | 0 |
| pl | forex-gold-oil | 11/11 | 3 | OK | 1 | 0 |
| he | bitcoin-liquidity-risk | 9/9 | 3 | OK | 0 | 0 |
| he | economic-cycles-retail | 9/9 | 3 | OK | 0 | 0 |
| he | dollar-global-markets | 9/9 | 3 | OK | 0 | 0 |
| he | etfs-global-wealth | 9/9 | 3 | OK | 0 | 0 |
| he | forex-gold-oil | 9/9 | 3 | OK | 0 | 0 |
| uk | dollar-global-markets | 11/11 | 3 | OK | 0 | 0 |
| uk | forex-gold-oil | 11/11 | 3 | OK | 0 | 0 |
| uk | economic-cycles-retail | 10/10 | 3 | OK | 0 | 0 |
| uk | bitcoin-liquidity-risk | 10/10 | 3 | OK | 0 | 0 |
| uk | etfs-global-wealth | 9/9 | 3 | OK | 0 | 0 |
| ms | dollar-global-markets | 12/12 | 3 | OK | 0 | 0 |
| ms | forex-gold-oil | 12/12 | 3 | OK | 0 | 0 |
| ms | economic-cycles-retail | 10/10 | 3 | OK | 0 | 0 |
| ms | bitcoin-liquidity-risk | 10/10 | 3 | OK | 0 | 0 |
| ms | etfs-global-wealth | 11/11 | 3 | OK | 0 | 0 |

Próximo: homologação de prévia, renderização de tabelas, metadados, mobile e RTL, revisão linguística integral dos trechos remanescentes e autorização de deploy de produção.
