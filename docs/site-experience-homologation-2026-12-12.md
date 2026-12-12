# Site e experiência digital — etapa 3

## Entrega em homologação

- Centralização de destinos Formiga/Lobo e ofertas Elite nos 22 idiomas. As referências de exibição em reais preservam a tabela Lastlink já presente no site; os checkouts existentes não foram alterados.
- Research: corrigidos os botões que apontavam para o canal de outro nível.
- Página inicial: Formiga, Lobo, Elite, Select e Private como cinco caminhos de entrada, sem sugerir que todos sejam etapas obrigatórias; links diretos para os três níveis educacionais.
- Formação: status explícito para ofertas sem checkout e contato de suporte já existente. Nenhum checkout novo foi inventado.
- Parceiros: valores Elite derivados da mesma tabela; demais preços consultáveis nas páginas específicas, evitando cópias divergentes.
- Ticker: reaproveitamento temporário de cotação na mesma aba entre rotas por até 45 segundos; continua sem chamadas mobile ou quando a aba está oculta.

## Checklist recorrente de homologação

Antes de publicar, em português, inglês e idiomas RTL, além dos demais idiomas:

1. Verificar cada percurso Home → canal gratuito/Research → plano → checkout; comparar valores e moeda com a página real de pagamento, sem iniciar cobrança.
2. Verificar Home → nível educacional → grade → suporte ou checkout, e Home → Select/Private.
3. Revisar legibilidade, foco, navegação, quebra de texto, contraste nos temas claro/escuro e larguras 360, 768 e 1280 px.
4. Verificar os eventos de clique por rota, idioma e dispositivo, sem inserir dados pessoais; medir cliques nos CTAs e saída para checkout separadamente da venda confirmada.
5. Comparar volume de funções, banda e otimização de imagens no Vercel antes/depois, com janela e tráfego comparáveis; não inferir economia sem medir.
6. Validar se cada URL dos canais corresponde ao idioma e ao nível real. Alguns canais usam fallback EN e o árabe compartilha o mesmo destino para Formiga/Lobo; confirmar novos links com a Harpia antes de atualizar.
7. Rever se os 19 checkouts de Formação (15 níveis, 3 pacotes, 1 formação completa) foram configurados.

## Testes

- `npx tsc --noEmit --incremental false`
- `npm run build`
- `npx playwright test tests/site-commercial-catalog.spec.ts tests/home-card-localization.spec.ts tests/resource-efficiency.spec.ts`

Não publicar em produção antes de revisar o resultado em preview. A validação visual fica pendente se não houver navegador funcional.
