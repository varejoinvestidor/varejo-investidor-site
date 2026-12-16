# Mapas nos artigos sobre países (PT)

Os mapas estão dentro do exercício visual já existente: Índia, Japão, Irã/Índia/Indonésia, história da China, cadeia do carro alemão e Rússia/China/Irã. O cenário e a checagem permanecem nos mesmos lugares. O mesmo enunciado, alternativas e feedback estão depois do mapa, no próprio exercício. Seletores nativos funcionam por toque, mouse ou teclado, e as leituras completas também estão em texto.

A geometria vem do [Admin 0 – Countries, 1:110m](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/), Natural Earth v5.1.1, sob os [termos de domínio público](https://www.naturalearthdata.com/about/terms-of-use/). O gerador valida o SHA-256 do ZIP, recorta seus polígonos no enquadramento de cada artigo, usa projeção equiretangular com paralelo padrão no centro de cada recorte e arredonda os pontos projetados para unidades de SVG. Sem faixas quantitativas: o destaque indica o país em foco. O Japão mostra etapas de análise, não trajetos. Não há APIs, bibliotecas cartográficas ou imagens externas em tempo de leitura.

Para reproduzir, baixe `ne_110m_admin_0_countries.zip` pelo link oficial e rode:

```sh
python scripts/generate_article_maps.py /caminho/ne_110m_admin_0_countries.zip src/publisher/public/articleMapPaths.ts
```

Os caminhos ficam no servidor. Só o SVG e as leituras do artigo atual entram no HTML quando o trio de âncoras passa pela validação. As outras páginas e localidades não exibem nem carregam os mapas.

Nos três recortes adicionais, apenas o fundo de contexto é reduzido: tolerância subpixel de 0,8 unidade SVG e descarte de anéis de fundo menores que 3 unidades quadradas. Os países em foco conservam os vértices projetados do recorte. Os recortes da história da China mostram apenas o contorno atual como referência explícita; não há reconstrução histórica. Carro alemão e Rússia/China/Irã realçam papéis mencionados no texto, sem trajetos ou dados de mercado novos.
