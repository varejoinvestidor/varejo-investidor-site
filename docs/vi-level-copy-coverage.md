# Cobertura de idiomas das rotas de nível

A revisão separa idioma da navegação, idioma do conteúdo e verificação HTTP. Um 200 e um atributo lang local não comprovam tradução. O middleware entrega o locale da URL no cabeçalho, e a hidratação o confere na URL pública. O desvio principal está nas tabelas de conteúdo. Na prévia em localhost, o rewrite deve permanecer no mesmo host: 127.0.0.1 → localhost foi tratado como rewrite externo, perdeu o locale e exibiu a edição PT no HTML inicial. As três rotas corrigidas agora são explícitas, sem depender desse rewrite para selecionar idioma ou metadados. As rotas /uk e /ms têm módulos explícitos e não passam pelo rewrite padrão das rotas estabelecidas.

| Bloco de conteúdo | Antes deste patch: efetivamente nativo |
| --- | --- |
| Formiga: hero/princípios | PT, EN, ES, HE, HI, JA, UK, MS |
| Formiga: extensão de copy e exercício próprio | PT, EN, ES, UK, MS |
| Lobo e Harpia: hero/princípios | PT, EN, ES, HE, HI, JA, UK, MS |
| Roteiro de cinco etapas, três níveis | PT, EN, ES, HE, UK, MS |
| Vida real e arquitetura patrimonial, três níveis | PT, EN, ES, UK, MS |
| Hero editorial, resultados de aprendizagem e exercício aplicado de Lobo/Harpia | PT, EN, UK, MS. Nos demais, vê-se o hero do pack de personagem, quando existe, e o caso em EN; resultados por etapa não aparecem sem o editorial. |
| Cabeçalhos e preços | Há labels isolados e valores formatados por idioma mesmo quando o conteúdo está em EN; isso não indica página nativa. |

Idiomas com fallback no hero/princípios antes deste patch: FR, DE, IT, AR, FA, UR, BN, TR, RU, ID, VI, TH, TL (alias FIL), ZH, KO, PL. O corpo varia por tabela, conforme acima.

Este patch de primeira etapa adiciona corpo Harpia completo em FR, DE e IT: hero, princípios, quatro situações de vida real, arquitetura, cinco etapas com resultados, exercício e CTAs. Metadados específicos dessas três rotas usam o builder existente. Não modifica Formiga, Lobo, preços, moeda de venda, URLs de compra, disponibilidade, consentimento, estoque, sitemap ou regras de acesso. O caso hipotético antes mostrado em inglês nesses três idiomas continua em dólar americano, com as mesmas cifras e percentuais. A rota comercial principal continua em Serviços; comprar níveis e pacote continua condicionado às mesmas URLs existentes.

Próximo lote: reutilizar a estrutura segmentada por nível para AR/FA/UR/HE (rever `dir` em casos e arquitetura), BN/HI e os 11 idiomas restantes, separar os campos ausentes de ES/HE/HI/JA e evitar associar um novo idioma nativo à mudança de checkout. Confirmar sempre título/descrição e conteúdo no SSR, layout no celular, links, valores por moeda e compatibilidade UK/MS.
