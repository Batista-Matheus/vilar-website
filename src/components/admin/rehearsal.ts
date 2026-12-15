// This module has no connection to the commercial records, grants or work orders.
export const phases = [
  ["Base", "Medição", -1],
  ["D0", "Preparação", 0],
  ["D7", "Chamado", 7],
  ["D30", "Adoção", 30],
  ["D55", "Proposta", 55],
  ["D60", "Decisão", 60],
] as const;
export const examples = [
  "Proposta em análise",
  "Contrato pago",
  "Amostra pequena",
  "Meta perdida",
  "Falha crítica",
] as const;
export const before = [45, 60, 75, 90, 105, 120, 120, 125, 145, 165, 185, 230];
const after = [30, 40, 50, 65, 75, 90, 90, 100, 110, 125, 140, 180];
export const training = [
  "G01 treinou a equipe e revisou as permissões.",
  "M01 acessou o portal da unidade 101.",
  "F01 conferiu chamados e F02 conferiu vistorias.",
  "G01 revisou a triagem e o teclado do interfone simulado.",
];
export const ticket = [
  [
    "M01",
    "08h30",
    "Abrir chamado",
    "Registrou um vazamento na torneira da cozinha.",
  ],
  [
    "F01",
    "09h05",
    "Responder ao morador",
    "Confirmou o atendimento com o morador.",
  ],
  ["F01", "11h20", "Concluir reparo", "Trocou a vedação e encerrou o chamado."],
  [
    "G01",
    "11h45",
    "Conferir histórico",
    "Conferiu a unidade, o horário e a solução.",
  ],
] as const;
export const scenarios = ["usual", "small", "slow"] as const;
export const sampleNames = [
  "12 chamados · 90 min",
  "4 chamados · 80 min",
  "12 chamados · 108 min",
];
export const roles = ["G01", "F01", "F02"];
export const destinations = [
  "",
  "Exportar e encerrar",
  "Manter no piloto até a revisão",
  "Migrar após contratação",
];
export const intents = [
  "",
  "Em análise",
  "Quer contratar",
  "Não vai contratar",
];
export type State = {
  day: number;
  start: string;
  target: string;
  minimum: string;
  setup: boolean[];
  ticket: number;
  owner: string;
  fix: string;
  deadline: string;
  resolved: boolean;
  ai: string;
  support: string;
  quote: string;
  intent: string;
  destination: string;
  sample: (typeof scenarios)[number];
  paid: boolean;
  critical: boolean;
};
export function shift(day: string, n: number) {
  return new Date(Date.parse(day + "T12:00:00Z") + n * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function create(start: string, example = -1): State {
  const done = example >= 0,
    paid = done && example !== 0;
  return {
    day: done ? 5 : 0,
    start,
    target: "20",
    minimum: "10",
    setup: training.map(() => done),
    ticket: done ? 4 : 0,
    owner: "F01",
    fix: "Revisar a fila com a equipe no início de cada turno.",
    deadline: shift(start, 37),
    resolved: done,
    ai: "18",
    support: "75",
    quote: "649",
    intent: paid ? intents[2] : intents[1],
    destination: paid ? destinations[3] : destinations[1],
    sample: example === 2 ? "small" : example === 3 ? "slow" : "usual",
    paid,
    critical: example === 4,
  };
}
export function finalSample(sample: State["sample"]) {
  if (sample === "small") return [35, 70, 90, 150];
  if (sample === "slow")
    return [30, 50, 60, 70, 90, 108, 108, 110, 125, 145, 160, 180];
  return after;
}
export function median(minutes: number[]) {
  if (!minutes.length || minutes.some((m) => !Number.isFinite(m) || m < 0))
    return null;
  const sorted = [...minutes].sort((a, b) => a - b);
  const m = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
}
export const moneyOK = (v: string) => /^\d{1,8}(\.\d{1,2})?$/.test(v);
export function measures(s: State) {
  const final = finalSample(s.sample);
  const baseMedian = median(before)!,
    endMedian = median(final)!;
  const target = Number(s.target),
    minimum = Number(s.minimum);
  const valid =
    /^\d{1,3}$/.test(s.target) &&
    target > 0 &&
    target <= 100 &&
    /^\d{1,4}$/.test(s.minimum) &&
    minimum > 0;
  const enough = valid && before.length >= minimum && final.length >= minimum;
  const drop = ((baseMedian - endMedian) * 100) / baseMedian;
  return {
    valid,
    baseMedian,
    endMedian,
    final,
    enough,
    drop,
    met: enough && drop >= target,
  };
}
export function readiness(s: State) {
  const m = measures(s);
  return [
    m.valid,
    s.setup.length === training.length && s.setup.every(Boolean),
    s.ticket === ticket.length,
    !!s.owner &&
      !!s.fix.trim() &&
      s.deadline >= shift(s.start, 30) &&
      s.deadline <= shift(s.start, 60),
    [s.ai, s.support, s.quote].every(moneyOK) &&
      Number(s.quote) > 0 &&
      !!s.intent &&
      !!s.destination,
  ];
}
export function outcome(s: State) {
  const m = measures(s);
  const reasons: string[] = [];
  if (s.day !== 5)
    return {
      title: "Ensaio em andamento",
      reasons: ["Avance até o D60 para avaliar os últimos 30 dias."],
      eligible: false,
    };
  readiness(s).forEach((ok, i) => {
    if (!ok) reasons.push("Concluir a etapa " + phases[i][0] + ".");
  });
  if (!m.enough) reasons.push("Reunir a amostra mínima nos dois períodos.");
  else if (!m.met) reasons.push("Revisar a operação e repetir a medição.");
  if (!s.resolved) reasons.push("Resolver a pendência registrada no D30.");
  if (s.critical) reasons.push("Corrigir a falha crítica e repetir os testes.");
  if (!s.paid) reasons.push("Falta comprovar o pagamento do contrato.");
  if (s.intent === intents[3])
    reasons.push("Seguir o plano de saída do cliente.");
  const eligible = reasons.length === 0;
  return {
    title: eligible
      ? "Elegível para revisão"
      : s.critical
        ? "Expansão bloqueada"
        : !m.enough
          ? "Resultado inconclusivo"
          : s.intent === intents[3]
            ? "Encerrar o piloto"
            : "Não expandir",
    reasons,
    eligible,
  };
}
export function restore(raw: string | null, today: string): State {
  if (!raw) return create(today, 0);
  try {
    const value = JSON.parse(raw),
      defaults = create(today);
    if (
      !value ||
      Object.keys(defaults).some(
        (k) => typeof value[k] !== typeof defaults[k as keyof State],
      )
    )
      throw Error();
    const x: State = value;
    if (
      !/^20\d\d-\d\d-\d\d$/.test(x.start) ||
      shift(x.start, 0) !== x.start ||
      !Number.isInteger(x.day) ||
      !phases[x.day] ||
      !Array.isArray(x.setup) ||
      x.setup.length !== training.length ||
      !x.setup.every((v) => typeof v === "boolean") ||
      !Number.isInteger(x.ticket) ||
      x.ticket < 0 ||
      x.ticket > ticket.length ||
      !scenarios.includes(x.sample) ||
      !intents.includes(x.intent) ||
      !destinations.includes(x.destination) ||
      !roles.includes(x.owner)
    )
      throw Error();
    return x;
  } catch {
    return create(today, 0);
  }
}
export function report(s: State) {
  const m = measures(s),
    decision = outcome(s);
  const dates = (a: number, b: number) =>
    shift(s.start, a) + " a " + shift(s.start, b);
  const lines = [
    "VILAR TEST RESIDENCE · FASE 3 · SIMULAÇÃO",
    "Dados fictícios. Sem efeito sobre contratos, acessos ou cobrança.",
    "Dia de referência em Toronto · " + s.start,
    "Etapa consultada · " + phases[s.day][0],
    "Métrica · Mediana em minutos até a primeira resposta humana. Respostas automáticas ficam de fora.",
    "Base · " +
      dates(-30, -1) +
      " · " +
      before.length +
      " chamados · " +
      m.baseMedian +
      " min",
    "Minutos da base · " + before.join(", "),
    "Meta · " +
      s.target +
      "% de redução · mínimo de " +
      s.minimum +
      " chamados por período",
    ...training.map(
      (t, i) => "D0 · " + (s.setup[i] ? "Conferido" : "Pendente") + " · " + t,
    ),
    "D7 · VTR-007 · Unidade 101 · " + s.ticket + "/4 ações",
    ...ticket.slice(0, s.ticket).map(([r, t, , v]) => [r, t, v].join(" · ")),
    "D30 · " +
      s.fix +
      " · " +
      s.owner +
      " · " +
      s.deadline +
      " · " +
      (s.resolved ? "Resolvido" : "Em aberto"),
    "D55 · IA CAD " +
      s.ai +
      " · Suporte CAD " +
      s.support +
      " · Proposta mensal CAD " +
      s.quote,
    "Intenção no D55 · " +
      s.intent +
      " · Plano de dados do D55 · " +
      s.destination,
  ];
  if (s.day === 5)
    lines.push(
      "Período final · " +
        dates(30, 59) +
        " · " +
        m.final.length +
        " chamados · " +
        m.endMedian +
        " min",
      "Minutos do período final · " + m.final.join(", "),
      "Redução observada · " +
        m.drop.toFixed(1).replace(".", ",") +
        "% · " +
        (!m.enough
          ? "Amostra insuficiente"
          : m.met
            ? "Meta atingida"
            : "Meta não atingida"),
      "Contrato pago · " +
        (s.paid ? "Sim" : "Não") +
        " · Falha crítica · " +
        (s.critical ? "Sim" : "Não"),
    );
  lines.push(
    "Decisão simulada · " + decision.title,
    ...decision.reasons,
    ...(s.day === 5
      ? [
          decision.eligible
            ? "Reconfirmar o destino dos dados e registrar a decisão da direção."
            : "Revisar as pendências com G01 em " +
              shift(s.start, 67) +
              " ou executar o plano de saída.",
        ]
      : []),
    "O GPT-Live real continua pendente na Fase 1. Não há autorização para ativar um prédio ou divulgar resultados.",
  );
  return lines.join("\n");
}
