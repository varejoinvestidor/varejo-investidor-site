import { EditorialCardIllustration } from "../../src/components/EditorialCardIllustration";
import type { SupportedLocale } from "../../src/i18n";
import { getNativeLevelLocale } from "../../src/data/nativeLevelLocale";
import styles from "./formiga.module.css";

type Copy = {
  eyebrow: string;
  title: string;
  intro: string;
  cases: readonly (readonly [title: string, context: string, action: string])[];
  weekLabel: string;
  weekTitle: string;
  week: readonly (readonly [days: string, title: string, task: string])[];
  progressTitle: string;
  progress: string;
};

const realLife = {
  pt: {
    eyebrow: "A realidade da Formiga",
    title: "Quando o mês não fecha, investir não é a primeira tarefa.",
    intro: "A fase Formiga começa na vida real: renda que muda, conta que vence antes do pagamento e decisões tomadas com pressa. O primeiro objetivo é entender o que está acontecendo e quais escolhas estão ao seu alcance, mesmo quando não sobra nada.",
    cases: [
      ["Renda apertada ou irregular", "O valor do mês pode até parecer suficiente no papel, mas o dinheiro entra em dias diferentes das contas.", "Em um calendário, separe entradas confirmadas das esperadas. Compare as datas com aluguel, alimentação, transporte e outras despesas essenciais."],
      ["Dívida e imprevistos", "Um conserto urgente pode virar mais uma parcela, e parcelas pequenas podem comprometer o mês seguinte.", "Liste os vencimentos, o valor de cada parcela e o custo total informado em cada dívida. Marque o que vence antes da próxima entrada para enxergar onde falta caixa."],
      ["Compras por impulso e pressão", "Urgência, comparação e promoções podem fazer uma compra parecer uma oportunidade que não volta.", "Antes de uma compra não essencial, pergunte o que ela resolve, quanto custa no total e de qual compromisso sairia o dinheiro. Se não for urgente, experimente adiar a decisão."],
      ["Pouco tempo e custo de oportunidade", "Quem tem pouco tempo para revisar as contas pode adiar decisões até que elas fiquem caras. Usar dinheiro ou tempo em uma escolha também deixa outra para depois.", "Escolha um compromisso que você consegue revisar nesta semana. Compare duas alternativas pelo custo, pelo tempo e pelo que teria de adiar em cada uma."],
    ],
    weekLabel: "Um exercício para a primeira semana",
    weekTitle: "Sete dias para entender melhor o seu mês",
    week: [
      ["Dias 1 e 2", "Registre o que já aconteceu", "Use extrato, carteira ou caderno. Anote o que entrou e o que saiu na última semana, sem tentar consertar tudo de uma vez."],
      ["Dias 3 a 5", "Olhe as próximas duas semanas", "Marque as contas que vão vencer e quando o dinheiro está previsto para entrar. Separe o que está confirmado do que ainda é incerto."],
      ["Dias 6 e 7", "Escolha uma próxima ação", "Pode ser conferir um encargo na fatura, colocar um vencimento no calendário ou entender melhor por que faltou dinheiro nesta semana. Defina quando vai revisar."],
    ],
    progressTitle: "Progresso também é não ser pego de surpresa.",
    progress: "Se não houve sobra, não force uma meta de poupança. Saber quais contas vencem antes da próxima entrada, identificar uma dívida que ficou de fora ou reservar um momento para revisar o mês já é progresso. O saldo pode ainda não ter mudado; a qualidade da próxima decisão, sim.",
  },
  en: {
    eyebrow: "The Formiga starting point",
    title: "When income does not cover the month, investing is not the first task.",
    intro: "Formiga starts with real life: irregular pay, bills due before payday, and decisions made in a rush. Start by understanding what is happening and which choices are within reach, even when there is nothing left to save.",
    cases: [
      ["Tight or irregular income", "Income may look sufficient on paper, but money arrives on different dates from the bills.", "Put confirmed and expected income on a calendar separately. Compare the dates with rent, food, transport and other essentials."],
      ["Debt and unexpected expenses", "An urgent repair can turn into another payment, and even small instalments can squeeze the following month.", "List due dates, payments and the stated total cost of each debt. Mark what is due before your next confirmed income."],
      ["Impulse purchases and pressure", "Urgency, comparison and promotions can make a purchase feel like a one-time opportunity.", "Before a non-essential purchase, ask what it solves, what it costs in total and which other expense would have to wait. If there is no urgency, try putting off the decision."],
      ["Limited time and opportunity cost", "With little time to review bills, decisions can be delayed until they become costly. Spending money or time on one choice means putting another aside.", "Pick one commitment to review this week. Compare two alternatives by cost, time and what you would give up with each."],
    ],
    weekLabel: "A first-week exercise",
    weekTitle: "Seven days to better understand your month",
    week: [
      ["Days 1 and 2", "Write down what has already happened", "Use your statements, wallet or a notebook. Record what came in and what went out in the past week without trying to fix everything at once."],
      ["Days 3 to 5", "Look at the next two weeks", "Mark when bills are due and when you expect income. Separate confirmed money from amounts that are still uncertain."],
      ["Days 6 and 7", "Choose one next action", "Check a charge on a statement, add a due date to your calendar or work out why you came up short this week. Set a date to review it."],
    ],
    progressTitle: "Being prepared counts as progress.",
    progress: "If there was nothing left over, there is no need to force a savings target. Knowing which bills are due before payday, spotting a debt you had missed or making time to review the month all count. Your balance may not have changed yet, but your next decision can.",
  },
  es: {
    eyebrow: "La realidad de la Hormiga",
    title: "Si el dinero no alcanza para el mes, invertir no es lo primero.",
    intro: "La etapa Hormiga parte de la vida real: ingresos variables, pagos que vencen antes de cobrar y decisiones tomadas con prisa. El primer paso es entender qué pasa y qué opciones tienes, incluso si hoy no puedes ahorrar.",
    cases: [
      ["Ingresos ajustados o irregulares", "Los números pueden cuadrar en el papel, aunque el dinero llegue después de que venzan las facturas.", "Anota por separado los ingresos confirmados y los esperados. Compara sus fechas con el alquiler, la alimentación, el transporte y otros gastos esenciales."],
      ["Deudas e imprevistos", "Una reparación urgente puede acabar en otra cuota, y hasta los pagos pequeños pueden afectar el mes siguiente.", "Registra los vencimientos, las cuotas y el costo total informado de cada deuda. Marca qué vence antes de tu próximo ingreso confirmado."],
      ["Compras impulsivas y presión", "La prisa, las comparaciones y las promociones pueden hacer que una compra parezca irrepetible.", "Antes de una compra no esencial, pregúntate qué resuelve, cuánto cuesta en total y qué gasto tendría que esperar. Si no es urgente, prueba a aplazar la decisión."],
      ["Poco tiempo y costo de oportunidad", "Si tienes poco tiempo para revisar las cuentas, aplazar una decisión puede salir caro. Dedicar dinero o tiempo a una cosa también implica renunciar a otra.", "Elige un compromiso que puedas revisar esta semana. Compara dos opciones por costo, por tiempo y por aquello que tendrías que aplazar."],
    ],
    weekLabel: "Un ejercicio para la primera semana",
    weekTitle: "Siete días para entender mejor tu mes",
    week: [
      ["Días 1 y 2", "Registra lo que ya pasó", "Usa tus movimientos bancarios, tu cartera o un cuaderno. Anota qué entró y qué salió en la última semana sin intentar solucionarlo todo de golpe."],
      ["Días 3 a 5", "Mira las dos próximas semanas", "Marca cuándo vencen los pagos y cuándo esperas cobrar. Distingue los ingresos confirmados de los que siguen siendo inciertos."],
      ["Días 6 y 7", "Elige una próxima acción", "Revisa un cargo, añade un vencimiento al calendario o identifica por qué te faltó dinero esta semana. Decide cuándo volverás a revisarlo."],
    ],
    progressTitle: "Estar preparado también es avanzar.",
    progress: "Si no te quedó dinero, no hace falta forzar una meta de ahorro. Saber qué vence antes de cobrar, detectar una deuda que habías pasado por alto o reservar tiempo para revisar el mes ya es un avance. Tu saldo aún puede ser el mismo; tu próxima decisión, no.",
  },
} satisfies Record<"pt" | "en" | "es", Copy>;

export function FormigaRealLife({ locale }: { locale: SupportedLocale }) {
  const language = locale === "pt" || locale === "es" ? locale : "en";
  const native = getNativeLevelLocale(locale);
  const copy = native?.lifeFormiga ?? realLife[language];
  return (
    <section id="formiga-vida-real" className={`${styles.content} ${styles.realLife}`} aria-labelledby="formiga-real-life-title" lang={native ? locale : language} dir="ltr">
      <div className={styles.wrap}>
        <div className={styles.realLifeIntro}>
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}><span aria-hidden="true" />{copy.eyebrow}</p>
            <h2 id="formiga-real-life-title">{copy.title}</h2>
            <p>{copy.intro}</p>
          </div>
          <EditorialCardIllustration name="study" compact />
        </div>
        <div className={styles.realLifeCases}>
          {copy.cases.map(([title, context, action]) => (
            <article className={styles.realLifeCase} key={title}>
              <h3>{title}</h3>
              <p>{context}</p>
              <p className={styles.realLifeAction}>{action}</p>
            </article>
          ))}
        </div>
        <div className={styles.realLifeWeek} aria-labelledby="formiga-first-week">
          <p className={styles.eyebrow}><span aria-hidden="true" />{copy.weekLabel}</p>
          <h3 id="formiga-first-week">{copy.weekTitle}</h3>
          <ol className={styles.realLifeDays}>
            {copy.week.map(([days, title, task]) => (
              <li key={days}>
                <p className={styles.eyebrow}>{days}</p>
                <h4>{title}</h4>
                <p>{task}</p>
              </li>
            ))}
          </ol>
        </div>
        <aside className={styles.realLifeProgress}>
          <h3>{copy.progressTitle}</h3>
          <p>{copy.progress}</p>
        </aside>
      </div>
    </section>
  );
}
