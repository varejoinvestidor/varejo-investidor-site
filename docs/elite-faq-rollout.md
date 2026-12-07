# FAQ Elite — checklist de revisão e implantação

## O que entra no PR
- /sinais: versão de revisão em português com 40 perguntas, oito categorias,
  12 prioritárias sem duplicação e limite de 600 caracteres por resposta.
- Busca local sem acentos, filtros, controles de teclado, contagem, estado vazio,
  links por pergunta, visual demonstrativo, fuso IANA local e manual, comparação,
  CTAs para os planos já existentes, Lobo público e relatórios históricos.
- Admin em /admin/relatorio-elite/faq para administradores já autorizados:
  criação e edição de originais e traduções, ordem, prioridade, revisão editorial
  e jurídica, estado, agendamento UTC, histórico/auditoria e interações de 30 dias.
- Migration aditiva: utiliza a estrutura institucional já instalada de Select/Private;
  sem aplicar a migration, não há painel persistente. Os 40 registros entram como
  rascunhos, separados por produto; a exibição do Elite nasce desligada.
- Roteamento, checkouts, preços, canais exclusivos e relatórios existentes não mudam.
  O CTA de contratação leva ao bloco oficial de planos, não cria checkout.
- Em produção, apenas conteúdo PT publicado com revisões aprovadas e data vencida
  pode ser disponibilizado; o controle adicional de visibilidade começa desativado.
  Ambiente local/de prévia usa versão de código para que o conteúdo possa ser revisado;
  não usa e não grava dados de visualização de prévia no banco de produção.

## Antes de habilitar em produção
1. Validar enquadramento, jurisdições, oferta, suporte e acesso, preços/renovação,
   cancelamento/reembolso, conteúdos educacionais disponíveis e relações comerciais
   com as instituições. Não assumir licença nem que finalidade educacional elimina
   obrigações regulatórias. A versão de revisão não atribui regulações ou retornos.
2. Subir migration em estágio, validar controles de papel, permissões, publicações,
   reversão e relatório com conta de teste. Não usar dados reais nem expor segredos.
3. Revisar e aprovar os registros e autorizar expressamente a implantação, antes
   de habilitar a seção Elite em produção. As funções de gravação e agregação
   ficam limitadas ao service role e não são chamáveis por visitante autenticado.
4. Traduzir e revisar todas as respostas, telas e parâmetros dos idiomas restantes
   antes de habilitá-los no site. O painel recebe traduções nos idiomas do projeto,
   mas a interface pública desta etapa está limitada a PT-BR.
5. Manter em fases seguintes: gestão de categorias/ícones, publicação em lote,
   duplicação assistida, supervisão jurídica por papel separado, comparativo e
   parâmetros operacionais administráveis, gestão de planos/canais/corretoras,
   integração de atribuição comercial, SSR/hreflang/FAQPage e metas de performance.
   O conteúdo do FAQ nesta versão é carregado pela API depois da hidratação,
   portanto não promete indexação nem resultados enriquecidos.
6. Acompanhar telemetria agregada sem armazenar texto digitado, dados de pagamento
   ou dados pessoais. Clique não confirma assinatura ou atribuição de venda.

Fontes para revisão do enquadramento: [Resolução CVM 20](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol020.html)
e [alerta CVM de Forex/CFD](https://www.gov.br/investidor/pt-br/educacional/publicacoes-educacionais/alertas/alerta_cvm_forex_2024.pdf).
