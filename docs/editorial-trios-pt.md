# Três exemplos nativos nos artigos PT

O registro em `src/publisher/public/editorialTrio.ts` habilita o piloto apenas para o slug em português de **A arquitetura de um Multi Family Office**. O artigo publicado é a fonte do corpo, da capa, dos dados e dos vínculos. O bloco do Ichimoku continua separado nesta primeira etapa.

## Expandir com segurança

1. Validar o slug e as três âncoras únicas e em ordem na versão pública do artigo (título completo de uma seção ou parágrafo, antes/depois).
2. Definir os três exemplos usando componentes conhecidos com propriedades tipadas; para o catálogo em lote, validar perguntas, alternativas, feedback, premissas e tabelas no servidor e serializar apenas os três exemplos do artigo atual.
3. Revisar a lista de imagens decorativas por slug. A remoção visual só ocorre com trio válido e URL exata; imagens com texto alternativo, legenda, links ou outras marcas, capa e banners não são ocultados. A regra não edita o CMS ou exclui ativos.
4. Se faltar uma âncora, se sua ordem mudar ou se o artigo não estiver no registro, o corpo original continua íntegro. Manter os módulos condicionais ao idioma e evitar HTML ou scripts do editor.
5. Conferir desktop, 375 px, temas do site, teclado, mudança de controles e conteúdo legível sem JavaScript; comparar cabeçalhos, tabelas, fontes e CTA à página antes da alteração.

O cenário de caixa usa R$ 600 mil e saída de R$ 100 mil por mês. O custo compartilhado anual por família usa R$ 300 mil divididos pela quantidade de famílias mais R$ 50 mil individuais. São exemplos fictícios, não cotações ou resultados operacionais.

## Catálogo dos demais artigos

Há 62 registros além das experiências dedicadas MFO e Ichimoku. O módulo `editorialExampleCatalog.ts` permanece apenas no servidor; `articleRoutes.tsx` envia ao cliente somente os três exercícios do artigo atual. Cada exercício tem dois caminhos de resposta e feedback em HTML nativo, sem novo script. `editorialExampleAnchors.pt.json` habilita somente âncoras e URLs previstas; se faltar alguma âncora no próprio TipTap, o artigo reaparece sem supressão. `scripts/generate_editorial_example_manifests.py` gera um manifesto revisável a partir dos detalhes públicos.

As 11 peças de vídeo sem prosa para três âncoras preservam o player e usam os três exemplos como complemento depois do conteúdo, sem supressão. Exigem o ID verificado do vídeo e corpo vazio (10 casos), ou vídeo incorporado e hash da única entrada de texto (BNB). O gráfico de saldo do artigo sobre R$ 10 milhões só é substituído se URL e alt conferirem exatamente; os quatro saldos reaparecem em tabela acessível. Links, banners, fontes, capas, demais idiomas e a API do app não foram alterados.

## Análises gráficas preservadas

Oito análises específicas em PT são excluídas das experiências e da mudança de capa do catálogo. A lista exata está em `originalTradingArticles.ts`; essas rotas recebem o corpo, os gráficos nos pontos de origem e a composição antiga de capa/player sem alterações. A exceção não é por palavra-chave: a aula de Ichimoku, o BNB educativo e a comparação Bitcoin/Ouro continuam no novo formato. As outras 56 páginas PT conservam os três exemplos. O CMS e a API não são alterados.
