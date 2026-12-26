# Financeiro global | revisão de 26/12/2026

Rota administrativa: `/admin/partnership/financeiro`. Exige papel admin no servidor, inclusive consultas do histórico. O ambiente da Stripe é mostrado expressamente; modo de teste nunca alimenta indicadores reais. Não há novos webhooks, filas n8n, alterações de preços, compras, pagamentos, alteração de comissões ou migrações nesta revisão.

## Fontes e escopo

- Lastlink Sales API, `sales:read`: vendas por data e status atual, valores BRL, reconciliação com o resumo do produtor; não é liquidação. Produtos por combinação e linhas somente quando a soma integral de itens coincide com o bruto. Atribuição por campanha controlada; país internacional e moeda exibida são dimensões distintas.
- Lastlink subscriptions, `subscriptions:read`: fotografia atual e coortes de criação, não churn histórico ou MRR. A data prevista de cobrança é um dia de calendário (UTC meia-noite na API); não deslocar ao dia anterior.
- Ranking Lastlink por período: referência de afiliado extraída exclusivamente do campo oficial de parceiro; HMAC efêmero por consulta, não armazenado, saída apenas rótulo sequencial e indicadores agregados. Campo mascarado/ausente é não atribuído a identidade individual. Nunca usa e-mail de comprador. Ranking cumulativo de CSV separado por lote.
- Ranking nominal e líderes: base histórica de cobranças existentes, somente pagamento confirmado, is_test=false e vínculo manual explícito. Não somar a Sales API, não inferir vínculo por e-mail/nome/código, não calcular pagamentos. Histórico incompleto explicitado.
- Stripe: Balance Transactions por data de lançamento de saldo, moeda de liquidação, categoria, bruto assinado/taxa/líquido. Não equivale a receita por produto ou repasse bancário. Lista de produtos e assinatura atual via API, teste/live segregados; não expandir customer/source. MRR e churn N/D até contrato e eventos verificados.

## Stripe (configuração posterior, aprovação necessária)
- `STRIPE_FINANCE_MODE`: `test` ou `live`.
- `STRIPE_FINANCE_ACCOUNT_ID`: conta oficial exata.
- `STRIPE_FINANCE_READ_KEY`: chave restrita `rk_test_` ou `rk_live_` do modo correspondente, somente escopos de leitura de conta, saldo/transações, produtos, assinaturas. Nunca chave total nem variável NEXT_PUBLIC_. O leitor verifica ID da conta antes de consultar, restringe host e método GET, sem redirecionamento, no-store. Não copiar credencial para código ou logs.
- O conector autorizado em 26/12 estava somente em modo de teste; as consultas oficiais de produtos, movimentações e assinaturas retornaram listas vazias. Não implica zero vendas reais. Sem chave de serviço no Admin e validação autorizada, o painel fica N/D.

## Atribuição e implantação
- Links de Elite aprovados mantêm host/caminho/plano e recebem UTM de origem do site por idioma; Stripe recebe referência pública sem dados de pessoa. Preservar parâmetros de referência já existentes. Não gerar checkout, preço, destino ou comissão novos.
- Validar em sandbox o registro dos parâmetros de campanha e Checkout Session, incluindo renovação sem UTM original (relação por assinatura oficial, não inferência). Só após prova no provedor concluir atribuição de receita por idioma. País, idioma de visualização e de atendimento permanecem diferentes.
- Catálogo administrativo inclui Elite, Formação 15 níveis, cursos, serviços, Select/Private, IB e receita própria de redes. Identificadores reais de produto/preço/contrato ainda devem ser associados de forma versionada. Não registrar AUM, depósitos ou monetização particular de afiliado como receitas.
- Próximo lote: conciliação de pagamentos da Stripe por invoice/item e repasse, identificação aprovada de afiliados, histórico de eventos de assinatura com datas efetivas e coortes por base inicial. Atribuição global, MRR/ARR, churn, CAC/LTV, caixa consolidado, variável de comissões e serviços sem recibo continuam N/D. Sem somar moedas diferentes ou números do modo teste.

## QA e release
- Fixture sintética: moeda, datas, dedupe, falta de cobertura, compra com dois produtos, ranking anônimo/nominal, reembolso, teste/live, fonte indisponível, autorização admin, render SSR, 24 URLs e preservação de atribuições.
- Antes de produção verificar build, mobile e desktop, autorização real anônimo/editor/admin, disponibilidade e reconciliação de fonte; credenciais não alteradas nesta revisão. Sem deploy antes de autorização expressa conforme decisão de 08/01.
