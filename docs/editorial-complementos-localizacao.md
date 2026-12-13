# Complementos nativos no corpo do artigo

Este PR é empilhado sobre o #61. Acrescenta somente dois tipos de complemento a quatro rotas verificadas (português e francês): uma pilha 3D que explica sete camadas de um Multi Family Office e uma simulação cambial no artigo sobre a Índia. O código e a arte SVG ficam no site. O conteúdo no Publisher, suas imagens, o Admin, as canônicas, o CTA e a API do app ficam intactos.

## Uma experiência por tipo, sem HTML por idioma
1. **Identidade editorial:** `mfo-layers` e `india-fx` representam dois artigos lógicos mesmo quando o slug muda. `src/publisher/public/articleComplements.ts` vincula a chave ao locale, a um slug publicado e a dois H2 confirmados, antes/depois da seção pertinente. Se a ordem não confere, o título de inserção é duplicado, ou falta o dicionário, não se insere nada.
2. **Dicionário tipado:** `articleComplementCopy.ts` exige o conjunto completo de textos, controles, perguntas/ações, acessibilidade e fallback sem JavaScript. Se uma versão editorial não foi revisada, mantenha-a fora do dicionário e da ativação. Nunca use Português como substituto. Formatação segue `Intl`; a direção segue os locales do site. A orientação do eixo abaixo de zero permanece fixa e os termos traduzidos respeitam RTL.
3. **Dados e cálculo:** a sequência de sete camadas e o caso fictício são os mesmos do protótipo. A fórmula de `editorialFx.ts` é `(1 + ativo/100) × (1 + câmbio/100) − 1`. Os valores iniciais são 10%, −8% e 100 unidades da moeda de quem lê. O resultado é +1,2%/101,20, sem taxa, imposto ou spread. Localize a escrita dos valores; não converta nem acrescente uma moeda a esse caso hipotético.
4. **Acessibilidade e custo:** React e SVG locais, sem WebGL/script remoto/novo pacote. O MFO tem sete `details` acessíveis com ou sem JS. O SVG estático é decorativo na leitura por voz; a pilha pode ser clicada com JS, mas não substitui a lista. Na Índia, os controles só são habilitados depois de hidratar; sem JS, fórmula, barras e resultado inicial permanecem legíveis. Não há movimento animado nos módulos.
5. **Leituras:** este complemento não inventa links nem substitui os relacionados existentes do MFO/Índia. Se a curadoria for solicitada, leve os destinos ao mesmo padrão do #61: verifique a publicação e a canônica no idioma exato, renderize num único ponto, preserve o CTA e não preencha espaço com link de outro idioma.

## Inventário de rollout dos 22 idiomas

Estado deste PR em 13/12/2026: **PT e FR ativos no registro de homologação** (quatro artigos), **EN tem dicionário preparado, sem registro de publicação neste PR**, demais idiomas ainda sem dicionário/revisão e desativados. O inventário é auditável por código em `editorialComplementCoverage`. A busca na primeira página pública não confirma que uma versão não exista.

| Locale | Direção | Dicionário do módulo | Registro verificado neste PR |
|---|---|---|---|
| pt | LTR | Completo | MFO, Índia |
| en | LTR | Completo, não ativado | A verificar |
| es | LTR | Pendente | Índia: canônica confirmada, âncoras pendentes |
| fr | LTR | Completo | MFO, Índia |
| de | LTR | Pendente | A verificar |
| it | LTR | Pendente | A verificar |
| ar | RTL | Pendente | A verificar |
| fa | RTL | Pendente | A verificar |
| hi | LTR | Pendente | Índia: canônica confirmada, âncoras pendentes |
| ur | RTL | Pendente | A verificar |
| bn | LTR | Pendente | A verificar |
| tr | LTR | Pendente | A verificar |
| ru | LTR | Pendente | A verificar |
| id | LTR | Pendente | Índia: canônica confirmada, âncoras pendentes |
| vi | LTR | Pendente | A verificar |
| th | LTR | Pendente | A verificar |
| tl (`/fil/`) | LTR | Pendente | A verificar |
| zh | LTR | Pendente | A verificar |
| ja | LTR | Pendente | A verificar |
| ko | LTR | Pendente | Índia: canônica confirmada, âncoras pendentes |
| pl | LTR | Pendente | A verificar |
| he | RTL | Pendente | MFO e Índia: canônicas confirmadas, âncoras pendentes |

### Para cada nova localização
- Encontre a variante real no catálogo editorial autorizado ou índice público e confirme canônica, idioma, H2, mídia preservada e vínculo com o artigo de origem. Use o slug em Unicode normalizado no código — não a versão percent-encoded.
- Revise o dicionário inteiro com vocabulário editorial nativo, números/negativos e pontuação do idioma. Tomando como referência BRL no #61, preservar a moeda da origem; no exemplo cambial da Índia nenhuma moeda específica é imposta.
- Registre o par de âncoras na mesma PR da revisão. Rode testes de locale, controle e invalidação; no navegador, confira a rota exata em 390 e desktop, claro/escuro, sem JS, teclado e alfabeto/RTL quando aplicável.
- Faça rollout apenas de itens comprovados. Não altere o agrupamento do Publisher, banco ou tema para forçar variantes a aparecer.

Teste unitário: `node --import tsx --test src/publisher/public/articleComplements.test.ts src/publisher/public/treasuryPilot.test.ts`.

## Próximos pilotos propostos, fora deste PR
- **`ichimoku-example`:** reutilizar `IchimokuCrossExample` de `src/components/markets`, já usado no Guia, sem iframe. Usar a mesma lógica e a cópia do locale confirmado; se o componente completo pesar, extrair uma variante editorial pequena e testar equivalência dos cenários.
- **`pet-scene`:** renderizar apenas os assets e cenas aprovados do ecossistema. Não carregar o jogo inteiro, nem escrever XP/saldo, nem exigir áudio, movimento ou animação; disponibilizar exemplo textual equivalente.
- **App:** se essas experiências forem disponibilizadas no leitor interno, versionar o esquema de tipo/ID/dados/locale e compartilhar a lista permitida com o site. Um tipo desconhecido ou uma versão não suportada deve falhar fechado; a leitura do artigo precisa continuar sem o módulo. Nunca interpretar JavaScript ou HTML arbitrário vindo do Editor, CMS ou resposta pública da API.
