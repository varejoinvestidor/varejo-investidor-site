-- Reuse the institutional FAQ schema; Elite starts disabled in production.
alter table public.institutional_faq_questions
  add column if not exists legal_status text not null default 'review';

insert into public.institutional_faq_settings(product, section_visible)
values ('elite', false) on conflict (product) do nothing;

create index if not exists institutional_faq_events_elite_kind_time
  on public.institutional_faq_events (created_at desc, kind)
  where product = 'elite';

create or replace function public.vi_save_elite_faq(p jsonb, actor_email text)
returns uuid language plpgsql set search_path = public, pg_temp as $$
declare
  q_id uuid;
  q_slug text := p->>'slug';
  q_category text := p->>'category';
  q_language text := p->>'language';
  q_status text := p->>'status';
  q_editorial text := p->>'editorial';
  q_legal text := p->>'legal';
  q_translation_status text := p->>'translationStatus';
  original public.institutional_faq_questions%rowtype;
  previous public.institutional_faq_question_translations%rowtype;
  q_scheduled timestamptz := nullif(p->>'publishAt','')::timestamptz;
begin
  if not coalesce(
    q_slug ~ '^[a-z0-9-]{1,120}$'
    and q_language in ('pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he')
    and q_status in ('draft','editorial_review','legal_review','approved','published','disabled','archived')
    and q_editorial in ('review','approved')
    and q_legal in ('review','approved')
    and q_translation_status in ('draft','published','disabled')
    and char_length(trim(p->>'question')) between 1 and 180
    and char_length(trim(p->>'answer')) between 1 and 600
    and (p->>'position')::integer between 1 and 5000,
  false) then raise exception 'Campos do FAQ Elite inválidos'; end if;
  if not exists(select 1 from public.institutional_faq_categories where id=q_category and product='elite') then
    raise exception 'Categoria Elite não encontrada';
  end if;
  select * into original from public.institutional_faq_questions
    where product='elite' and slug=q_slug for update;
  if original.id is not null and original.updated_at is distinct from nullif(p->>'expected','')::timestamptz then
    raise exception 'Outra edição foi salva; recarregue o FAQ';
  end if;
  if original.id is null and q_language <> 'pt' then
    raise exception 'A versão original em português é obrigatória';
  end if;
  if q_status='published' and (q_editorial<>'approved' or q_legal<>'approved') then
    raise exception 'A publicação exige revisão editorial e jurídica aprovada';
  end if;
  if original.id is null then
    insert into public.institutional_faq_questions
      (product, slug, category_id, position, priority, status, editorial_status, legal_status, publish_at, published_at, keywords, updated_by)
    values ('elite', q_slug, q_category, (p->>'position')::integer, (p->>'priority')::boolean, q_status, q_editorial, q_legal, q_scheduled,
      case when q_status='published' then now() else null end, left(coalesce(p->>'keywords',''),240), actor_email)
    returning id into q_id;
  else
    q_id := original.id;
    update public.institutional_faq_questions set
      category_id=q_category, position=(p->>'position')::integer, priority=(p->>'priority')::boolean,
      status=q_status, editorial_status=q_editorial, legal_status=q_legal, publish_at=q_scheduled,
      published_at=case when q_status='published' then coalesce(original.published_at, now()) else null end,
      keywords=left(coalesce(p->>'keywords',''),240), updated_at=now(), updated_by=actor_email
    where id=q_id and product='elite';
  end if;
  select * into previous from public.institutional_faq_question_translations where question_id=q_id and language=q_language;
  insert into public.institutional_faq_history (question_id,language,snapshot,actor)
  values(q_id,q_language,jsonb_build_object('previous_question',to_jsonb(original),'previous_translation',to_jsonb(previous),'new',p-'expected'),actor_email);
  insert into public.institutional_faq_question_translations(question_id,language,question,answer,status,needs_review,updated_at)
  values(q_id,q_language,trim(p->>'question'),trim(p->>'answer'),q_translation_status,false,now())
  on conflict (question_id,language) do update set question=excluded.question,answer=excluded.answer,status=excluded.status,needs_review=false,updated_at=now();
  if q_language='pt' and previous.question_id is not null and
    (previous.question is distinct from trim(p->>'question') or previous.answer is distinct from trim(p->>'answer')) then
    update public.institutional_faq_question_translations set needs_review=true where question_id=q_id and language<>'pt';
  end if;
  insert into public.institutional_faq_audit_logs(product,action,actor,detail)
  values ('elite','save_question',actor_email,jsonb_build_object('slug',q_slug,'language',q_language,'status',q_status));
  return q_id;
end;
$$;
revoke all on function public.vi_save_elite_faq(jsonb,text) from public, anon, authenticated;
grant execute on function public.vi_save_elite_faq(jsonb,text) to service_role;

create or replace function public.vi_elite_faq_event_summary(from_date timestamptz)
returns table(event_kind text, identifier text, total bigint)
language sql stable set search_path = public, pg_temp as $$
  select kind, coalesce(question_slug,category_id,''), count(*)
  from public.institutional_faq_events
  where product='elite' and created_at>=greatest(from_date, now()-interval '90 days')
  group by 1,2 order by count(*) desc limit 100;
$$;
revoke all on function public.vi_elite_faq_event_summary(timestamptz) from public, anon, authenticated;
grant execute on function public.vi_elite_faq_event_summary(timestamptz) to service_role;

insert into public.institutional_faq_categories (id,product,icon,position)
values ('elite-sobre','elite','diamond',1), ('elite-funcionamento','elite','flow',2),
 ('elite-ichimoku','elite','trend',3), ('elite-mercados','elite','grid',4),
 ('elite-risco','elite','triangle',5), ('elite-resultados','elite','report',6),
 ('elite-assinaturas','elite','ring',7), ('elite-educacao','elite','book',8)
on conflict (id) do nothing;

insert into public.institutional_faq_category_translations (category_id,language,name)
values ('elite-sobre','pt','Sobre o Canal Elite'), ('elite-funcionamento','pt','Funcionamento dos sinais'),
 ('elite-ichimoku','pt','Metodologia Ichimoku'), ('elite-mercados','pt','Mercados, corretoras e plataformas'),
 ('elite-risco','pt','Capital, risco e execução'), ('elite-resultados','pt','Resultados e transparência'),
 ('elite-assinaturas','pt','Assinaturas, pagamentos e acesso'), ('elite-educacao','pt','Educação, suporte e evolução')
on conflict (category_id,language) do nothing;

with seed as (
  select * from jsonb_to_recordset($elite_faq_seed$[
  {
    "n": 1,
    "slug": "01-o-que-e-o-canal-elite-do-varejo-investidor",
    "category": "sobre",
    "q": "O que é o Canal Elite do Varejo Investidor?",
    "a": "O Canal Elite é uma estrutura de inteligência de mercado que disponibiliza sinais operacionais, análises financeiras, conteúdos especializados e recursos educacionais. O assinante recebe informações sobre oportunidades identificadas nos mercados globais, incluindo ativo, direção, entrada, objetivo e limite de perda. A execução permanece sob responsabilidade do investidor, que deve considerar seu capital e sua tolerância ao risco.",
    "priority": true
  },
  {
    "n": 2,
    "slug": "02-desde-quando-o-varejo-investidor-envia-sinais",
    "category": "sobre",
    "q": "Desde quando o Varejo Investidor envia sinais?",
    "a": "O Varejo Investidor desenvolve sua atividade de envio de sinais e acompanhamento dos mercados financeiros desde agosto de 2018. Ao longo desse período, a estrutura passou por diferentes ciclos econômicos, monetários e geopolíticos. Os relatórios históricos disponíveis permitem acompanhar parte dessa trajetória, compreender a metodologia operacional e avaliar os registros apresentados, sem garantia de repetição dos resultados.",
    "priority": false
  },
  {
    "n": 3,
    "slug": "03-qual-e-a-diferenca-entre-os-niveis-formiga-lobo-e-harpia",
    "category": "sobre",
    "q": "Qual é a diferença entre os níveis Formiga, Lobo e Harpia?",
    "a": "O nível Formiga representa a construção dos fundamentos financeiros. O nível Lobo desenvolve uma visão mais estratégica sobre os mercados, oferecendo conteúdos, análises e oportunidades selecionadas. O nível Harpia representa uma abordagem mais avançada, na qual o Canal Elite disponibiliza a estrutura completa de sinais, inteligência operacional, comunidade exclusiva e conteúdos especializados.",
    "priority": false
  },
  {
    "n": 4,
    "slug": "04-qual-e-a-diferenca-entre-o-canal-lobo-gratuito-e-o-canal-elite",
    "category": "sobre",
    "q": "Qual é a diferença entre o Canal Lobo gratuito e o Canal Elite?",
    "a": "O Lobo é gratuito e oferece conteúdo educativo e análises selecionadas. O Elite é uma assinatura que dá acesso aos sinais destinados a assinantes e às análises operacionais. Confira na oferta os conteúdos e benefícios disponíveis para o seu plano.",
    "priority": true
  },
  {
    "n": 5,
    "slug": "05-o-canal-elite-e-adequado-para-iniciantes",
    "category": "sobre",
    "q": "O Canal Elite é adequado para iniciantes?",
    "a": "O Canal Elite pode ser utilizado por investidores iniciantes que desejam desenvolver conhecimento sobre os mercados financeiros. Entretanto, receber um sinal não substitui a compreensão dos riscos, das plataformas e do dimensionamento das posições. Recomendamos que iniciantes utilizem os conteúdos educacionais disponíveis e pratiquem em conta demonstrativa antes de assumir exposição financeira real.",
    "priority": true
  },
  {
    "n": 6,
    "slug": "06-como-receberei-os-sinais-do-canal-elite",
    "category": "funcionamento",
    "q": "Como receberei os sinais do Canal Elite?",
    "a": "Os sinais são enviados diretamente pelo WhatsApp, por meio da estrutura de comunicação destinada aos assinantes. Cada publicação apresenta as informações necessárias para compreender a oportunidade identificada. O investidor deverá acompanhar as notificações, verificar as condições atuais do mercado e decidir se a operação é compatível com sua estratégia e seu gerenciamento de risco.",
    "priority": true
  },
  {
    "n": 7,
    "slug": "07-quantos-sinais-sao-enviados-por-dia",
    "category": "funcionamento",
    "q": "Quantos sinais são enviados por dia?",
    "a": "A estrutura operacional possui como referência o envio de 2 a 5 sinais por dia. Essa quantidade pode variar conforme volatilidade, liquidez, condições econômicas e oportunidades identificadas pela metodologia. Em determinados dias, poderão ser enviados menos sinais ou nenhum sinal. A prioridade é a qualidade da oportunidade, não o cumprimento obrigatório de uma quantidade diária.",
    "priority": true
  },
  {
    "n": 8,
    "slug": "08-em-quais-horarios-os-sinais-sao-enviados",
    "category": "funcionamento",
    "q": "Em quais horários os sinais são enviados?",
    "a": "Os sinais são normalmente enviados entre 8h e 15h e entre 21h e 0h, considerando o horário de Brasília. Essas janelas buscam acompanhar períodos relevantes de liquidez dos mercados internacionais. Os horários podem variar conforme eventos econômicos, mudanças sazonais, condições operacionais e oportunidades. Não existe garantia de envio em horários fixos.",
    "priority": true
  },
  {
    "n": 9,
    "slug": "09-quais-informacoes-estao-presentes-em-cada-sinal",
    "category": "funcionamento",
    "q": "Quais informações estão presentes em cada sinal?",
    "a": "Cada sinal apresenta o ativo financeiro, a direção da operação, o preço de entrada ou referência, o objetivo de realização de lucro, denominado Take Profit, e o limite de perda planejado, denominado Stop Loss. Também poderá incluir uma breve análise do cenário. Essas informações permitem compreender a estrutura da oportunidade antes de decidir pela execução.",
    "priority": false
  },
  {
    "n": 10,
    "slug": "10-preciso-executar-todas-as-operacoes-enviadas",
    "category": "funcionamento",
    "q": "Preciso executar todas as operações enviadas?",
    "a": "Não. O investidor possui autonomia para selecionar quais operações deseja executar. A decisão deve considerar disponibilidade de capital, exposição acumulada, correlação entre ativos, condições de mercado e tolerância ao risco. Executar todos os sinais indiscriminadamente pode aumentar a exposição financeira e comprometer a consistência do gerenciamento de risco.",
    "priority": false
  },
  {
    "n": 11,
    "slug": "11-o-que-acontece-se-eu-receber-um-sinal-atrasado",
    "category": "funcionamento",
    "q": "O que acontece se eu receber um sinal atrasado?",
    "a": "O preço pode apresentar mudanças significativas após o envio de um sinal. Caso a cotação esteja distante da entrada indicada, a relação entre risco e retorno poderá ter sido alterada. O investidor não deverá executar uma operação automaticamente apenas porque recebeu a notificação. É necessário avaliar se a oportunidade continua válida ou aguardar uma nova referência operacional.",
    "priority": false
  },
  {
    "n": 12,
    "slug": "12-o-canal-elite-informa-alteracoes-nas-operacoes",
    "category": "funcionamento",
    "q": "O Canal Elite informa alterações nas operações?",
    "a": "Quando aplicável, a equipe pode comunicar mudanças de cenário ou acompanhamento da operação. Não conte com atualizações em todos os sinais: acompanhe o mercado e gerencie sua posição. Preços, execução e riscos podem ser diferentes na sua conta.",
    "priority": false
  },
  {
    "n": 13,
    "slug": "13-qual-metodologia-e-utilizada-na-elaboracao-dos-sinais",
    "category": "ichimoku",
    "q": "Qual metodologia é utilizada na elaboração dos sinais?",
    "a": "O Varejo Investidor utiliza o Ichimoku Kinko Hyo como fundamento de sua leitura operacional. A metodologia considera tendência, equilíbrio de preços, regiões de suporte e resistência, posicionamento das médias e estrutura da nuvem. A análise também observa o contexto do ativo e as condições de mercado, buscando identificar oportunidades com critérios operacionais definidos.",
    "priority": true
  },
  {
    "n": 14,
    "slug": "14-o-que-e-o-ichimoku-kinko-hyo",
    "category": "ichimoku",
    "q": "O que é o Ichimoku Kinko Hyo?",
    "a": "Ichimoku Kinko Hyo é um sistema japonês de análise técnica desenvolvido para interpretar diferentes dimensões do comportamento dos preços. Seus componentes permitem observar equilíbrio, tendência, regiões de suporte e resistência e relações temporais. Diferentemente de um indicador isolado, o Ichimoku oferece uma leitura integrada do contexto de mercado.",
    "priority": false
  },
  {
    "n": 15,
    "slug": "15-quais-sao-os-componentes-do-ichimoku",
    "category": "ichimoku",
    "q": "Quais são os componentes do Ichimoku?",
    "a": "O Ichimoku possui cinco componentes principais: Tenkan-sen, Kijun-sen, Senkou Span A, Senkou Span B e Chikou Span. Cada elemento desempenha uma função na interpretação do preço, do equilíbrio e da tendência. A leitura conjunta permite compreender relações entre movimento recente, estrutura histórica e possíveis regiões de interesse operacional.",
    "priority": false
  },
  {
    "n": 16,
    "slug": "16-como-interpretar-as-cores-do-ichimoku-utilizadas-pelo-varejo-investidor",
    "category": "ichimoku",
    "q": "Como interpretar as cores do Ichimoku utilizadas pelo Varejo Investidor?",
    "a": "Na padronização visual do Varejo Investidor, a Tenkan-sen é representada pela linha vermelha e a Kijun-sen pela linha azul. A nuvem de alta é apresentada em vermelho e a nuvem de baixa em azul. Essa organização facilita a leitura dos conteúdos educacionais e operacionais. As cores podem variar em outras plataformas e não constituem, isoladamente, sinais de compra ou venda.",
    "priority": false
  },
  {
    "n": 17,
    "slug": "17-o-ichimoku-funciona-em-todos-os-mercados",
    "category": "ichimoku",
    "q": "O Ichimoku funciona em todos os mercados?",
    "a": "O Ichimoku pode ser aplicado a diferentes mercados e períodos gráficos, incluindo moedas, metais, índices, commodities e criptoativos. Entretanto, cada mercado possui características próprias de volatilidade, liquidez e comportamento. A aplicação da metodologia exige adaptação ao contexto, não sendo possível garantir resultados equivalentes em todos os ativos ou condições econômicas.",
    "priority": false
  },
  {
    "n": 18,
    "slug": "18-quais-mercados-sao-acompanhados-pelo-canal-elite",
    "category": "mercados",
    "q": "Quais mercados são acompanhados pelo Canal Elite?",
    "a": "O Canal Elite acompanha oportunidades nos mercados internacionais de moedas, ouro, petróleo, índices financeiros e criptoativos. A seleção dos ativos depende das condições de mercado, da liquidez e da metodologia operacional. O objetivo não é operar todos os mercados diariamente, mas identificar oportunidades que apresentem características compatíveis com a estrutura de análise.",
    "priority": false
  },
  {
    "n": 19,
    "slug": "19-quais-sao-as-corretoras-utilizadas-pelo-varejo-investidor",
    "category": "mercados",
    "q": "Quais são as corretoras utilizadas pelo Varejo Investidor?",
    "a": "A página apresenta FxPro e Binance. A oferta de produtos, as condições e as restrições variam por país e por entidade. Consulte os termos da instituição antes de abrir conta. Links com indicação podem envolver remuneração; isso não é motivo para operar mais.",
    "priority": true
  },
  {
    "n": 20,
    "slug": "20-sou-obrigado-a-utilizar-as-corretoras-indicadas",
    "category": "mercados",
    "q": "Sou obrigado a utilizar as corretoras indicadas?",
    "a": "Antes de contratar, consulte as condições da oferta e tire dúvidas com o suporte. Se você usar outra instituição, confira se o instrumento, o contrato, o spread e a execução são comparáveis. Não presuma que uma referência de preço vale em todas as corretoras.",
    "priority": false
  },
  {
    "n": 21,
    "slug": "21-quais-plataformas-posso-utilizar-para-executar-os-sinais",
    "category": "mercados",
    "q": "Quais plataformas posso utilizar para executar os sinais?",
    "a": "A execução poderá ocorrer em plataformas compatíveis com os instrumentos e a corretora utilizada, como MetaTrader 5 e cTrader. O TradingView poderá auxiliar na análise gráfica e, quando houver integração compatível, na execução. Para criptoativos, poderão ser utilizadas as plataformas disponibilizadas pela instituição escolhida. A compatibilidade deverá ser verificada individualmente.",
    "priority": false
  },
  {
    "n": 22,
    "slug": "22-por-que-o-preco-pode-ser-diferente-na-minha-corretora",
    "category": "mercados",
    "q": "Por que o preço pode ser diferente na minha corretora?",
    "a": "Diferenças de cotação podem ocorrer devido aos provedores de liquidez, spreads, horários de negociação, características contratuais e condições de execução. Também existem diferenças entre mercados à vista e derivativos. Antes de executar um sinal, o investidor deverá verificar se o instrumento corresponde ao ativo analisado e se a relação entre entrada, objetivo e risco permanece adequada.",
    "priority": false
  },
  {
    "n": 23,
    "slug": "23-posso-utilizar-uma-conta-demonstrativa",
    "category": "mercados",
    "q": "Posso utilizar uma conta demonstrativa?",
    "a": "Se a sua plataforma oferecer conta demonstrativa para o ativo, ela pode ajudar a conhecer o ambiente sem usar capital real. A simulação não reproduz necessariamente a liquidez, o deslizamento, os custos ou a pressão de operar com dinheiro.",
    "priority": false
  },
  {
    "n": 24,
    "slug": "24-qual-e-o-capital-minimo-para-comecar-a-operar",
    "category": "risco",
    "q": "Qual é o capital mínimo para começar a operar?",
    "a": "O capital necessário depende dos instrumentos utilizados, dos requisitos da corretora, do tamanho mínimo das posições e do gerenciamento de risco. Não existe um valor universal que seja adequado a todos os investidores. A escolha deve considerar a capacidade de suportar perdas, os custos operacionais e a exposição pretendida. Nunca utilize recursos destinados a despesas essenciais ou compromissos financeiros.",
    "priority": true
  },
  {
    "n": 25,
    "slug": "25-como-definir-o-tamanho-do-lote-de-uma-operacao",
    "category": "risco",
    "q": "Como definir o tamanho do lote de uma operação?",
    "a": "O dimensionamento da posição deve considerar o patrimônio disponível, o risco financeiro aceito, a distância entre a entrada e o Stop Loss e as especificações do instrumento. Um mesmo lote pode representar exposições muito diferentes entre ativos. O tamanho da posição deve ser calculado individualmente, evitando utilizar referências de outros investidores sem considerar as características da própria conta.",
    "priority": false
  },
  {
    "n": 26,
    "slug": "26-o-que-e-stop-loss",
    "category": "risco",
    "q": "O que é Stop Loss?",
    "a": "Stop Loss é uma ordem destinada a encerrar uma posição quando o mercado alcança determinada condição de preço desfavorável. Sua finalidade é estabelecer um limite de perda planejado. Entretanto, em situações de baixa liquidez, gaps ou movimentos abruptos, a execução pode ocorrer em preço diferente do solicitado. O Stop Loss reduz determinados riscos, mas não garante uma perda máxima exata.",
    "priority": false
  },
  {
    "n": 27,
    "slug": "27-o-que-e-take-profit",
    "category": "risco",
    "q": "O que é Take Profit?",
    "a": "Take Profit é uma ordem destinada a encerrar uma posição quando o mercado alcança determinada região de preço favorável. Sua função é estabelecer um objetivo operacional previamente definido. O mercado pode não atingir esse objetivo, e as condições de execução podem variar. O Take Profit deve ser analisado em conjunto com a entrada, o Stop Loss e o contexto da operação.",
    "priority": false
  },
  {
    "n": 28,
    "slug": "28-o-que-e-alavancagem-e-quais-sao-seus-riscos",
    "category": "risco",
    "q": "O que é alavancagem e quais são seus riscos?",
    "a": "A alavancagem permite assumir uma exposição financeira superior ao capital utilizado como margem. Embora amplie a capacidade operacional, também pode intensificar perdas e provocar encerramento compulsório de posições. Em determinadas jurisdições, as perdas podem superar o capital depositado. A utilização deve respeitar limites compatíveis com a capacidade financeira e o gerenciamento de risco.",
    "priority": false
  },
  {
    "n": 29,
    "slug": "29-posso-operar-varios-sinais-simultaneamente",
    "category": "risco",
    "q": "Posso operar vários sinais simultaneamente?",
    "a": "Sim, desde que a exposição acumulada seja compatível com o gerenciamento de risco. Diferentes operações podem apresentar correlação entre ativos, moedas e fatores econômicos, ampliando perdas simultâneas. O investidor deve considerar o risco total da carteira, a margem disponível e as posições existentes, não apenas o risco individual de cada operação.",
    "priority": false
  },
  {
    "n": 30,
    "slug": "30-onde-posso-consultar-os-resultados-historicos-do-canal-elite",
    "category": "resultados",
    "q": "Onde posso consultar os resultados históricos do Canal Elite?",
    "a": "O Varejo Investidor disponibiliza uma estrutura de relatórios históricos com registros operacionais desde agosto de 2018. Os relatórios permitem acompanhar os períodos disponíveis, os ativos analisados e os resultados registrados. A consulta deve considerar a abrangência dos dados, os critérios de contabilização e a diferença entre o resultado de um sinal e o resultado financeiro de uma conta individual.",
    "priority": true
  },
  {
    "n": 31,
    "slug": "31-o-que-sao-pips-e-como-interpretar-os-resultados",
    "category": "resultados",
    "q": "O que são pips e como interpretar os resultados?",
    "a": "Pip é uma unidade utilizada para representar determinadas variações de preço, especialmente no mercado Forex. Seu valor financeiro depende do instrumento, do tamanho da posição e da moeda da conta. Resultados expressos em pips não representam automaticamente rentabilidade percentual ou lucro monetário. Outros mercados podem utilizar pontos, ticks ou unidades específicas de variação.",
    "priority": false
  },
  {
    "n": 32,
    "slug": "32-por-que-meu-resultado-pode-ser-diferente-do-relatorio",
    "category": "resultados",
    "q": "Por que meu resultado pode ser diferente do relatório?",
    "a": "O resultado individual depende do preço de execução, do lote utilizado, dos custos, da corretora, da liquidez, das operações selecionadas e das decisões tomadas pelo investidor. Os relatórios representam os registros da estrutura de sinais conforme sua metodologia de contabilização. Eles não reproduzem necessariamente o desempenho financeiro de cada assinante.",
    "priority": false
  },
  {
    "n": 33,
    "slug": "33-o-canal-elite-possui-uma-taxa-de-acerto-garantida",
    "category": "resultados",
    "q": "O Canal Elite possui uma taxa de acerto garantida?",
    "a": "Não. A taxa de acerto pode variar conforme os mercados, os períodos analisados e as condições econômicas. Uma estratégia não deve ser avaliada exclusivamente pela quantidade de operações positivas, mas também pela relação entre ganhos e perdas, exposição, custos e consistência. Nenhuma metodologia garante uma taxa de acerto permanente ou resultados positivos.",
    "priority": false
  },
  {
    "n": 34,
    "slug": "34-posso-viver-exclusivamente-dos-sinais-do-canal-elite",
    "category": "resultados",
    "q": "Posso viver exclusivamente dos sinais do Canal Elite?",
    "a": "Não existe garantia de que os sinais produzirão renda suficiente para substituir uma atividade profissional. A capacidade de gerar resultados depende do capital, dos riscos assumidos, das condições de mercado e da execução individual. O Canal Elite deve ser compreendido como uma ferramenta de inteligência operacional e desenvolvimento financeiro, não como promessa de renda fixa ou independência financeira.",
    "priority": false
  },
  {
    "n": 35,
    "slug": "35-quais-sao-os-planos-de-assinatura-disponiveis",
    "category": "assinaturas",
    "q": "Quais são os planos de assinatura disponíveis?",
    "a": "Veja os prazos, o preço, a moeda e as condições de renovação na seção de planos desta página e no checkout oficial. As opções exibidas dependem do mercado e da plataforma de pagamento. Confira esses dados antes de contratar.",
    "priority": true
  },
  {
    "n": 36,
    "slug": "36-como-receberei-acesso-apos-realizar-o-pagamento",
    "category": "assinaturas",
    "q": "Como receberei acesso após realizar o pagamento?",
    "a": "Siga as instruções apresentadas no checkout e após a confirmação do pagamento. Se não encontrar a orientação de acesso, procure o suporte oficial. Nunca envie senhas da sua conta financeira. O link de acesso exclusivo não fica no FAQ público.",
    "priority": true
  },
  {
    "n": 37,
    "slug": "37-como-funcionam-o-cancelamento-a-renovacao-e-o-reembolso",
    "category": "assinaturas",
    "q": "Como funcionam o cancelamento, a renovação e o reembolso?",
    "a": "Confira as condições do plano e a legislação aplicável. Para consultar cobranças ou solicitar cancelamento ou reembolso, use o ambiente oficial de pagamento ou procure o suporte. Cancelar uma renovação e solicitar reembolso de um pagamento são ações distintas.",
    "priority": false
  },
  {
    "n": 38,
    "slug": "38-o-canal-elite-tambem-oferece-conteudos-educacionais",
    "category": "educacao",
    "q": "O Canal Elite também oferece conteúdos educacionais?",
    "a": "A estrutura do Elite pode incluir conteúdo educacional e análises. Confirme na seção de planos as aulas e os materiais disponíveis na sua oferta. Receber sinais não substitui o estudo da metodologia nem o controle de risco.",
    "priority": false
  },
  {
    "n": 39,
    "slug": "39-qual-e-a-diferenca-entre-o-canal-elite-o-select-e-o-private",
    "category": "educacao",
    "q": "Qual é a diferença entre o Canal Elite, o Select e o Private?",
    "a": "No Elite, o assinante recebe sinais e decide se executa por conta própria. O Select e o Private são serviços distintos: consulte as páginas oficiais para entender o escopo, as condições e o tipo de acompanhamento de cada um.",
    "priority": false
  },
  {
    "n": 40,
    "slug": "40-como-posso-entrar-em-contato-com-o-suporte",
    "category": "educacao",
    "q": "Como posso entrar em contato com o suporte?",
    "a": "O suporte do Varejo Investidor poderá ser acessado pelos canais oficiais apresentados no site. A equipe poderá orientar sobre assinaturas, acesso, plataformas e funcionamento da estrutura. O atendimento não representa garantia de resultados ou acompanhamento individual de todas as operações. Serviços personalizados dependerão do escopo contratado e das autorizações aplicáveis.",
    "priority": false
  }
]$elite_faq_seed$::jsonb)
    as x(n int,slug text,category text,q text,a text,priority boolean)
), inserted as (
  insert into public.institutional_faq_questions(product,slug,category_id,position,priority,status,editorial_status,legal_status)
  select 'elite',slug,'elite-'||category,n,priority,'draft','review','review' from seed
  on conflict (product,slug) do nothing returning id,slug
)
insert into public.institutional_faq_question_translations(question_id,language,question,answer,status)
select inserted.id,'pt',seed.q,seed.a,'draft' from inserted join seed on seed.slug=inserted.slug
on conflict(question_id,language) do nothing;
