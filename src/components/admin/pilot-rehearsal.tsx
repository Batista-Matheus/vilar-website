"use client";
import { useState } from "react";
import {
  Building2,
  Check,
  ChevronDown,
  Download,
  RotateCcw,
  Timer,
  ClipboardCheck,
  LockKeyhole,
} from "lucide-react";
import {
  before,
  create,
  destinations,
  examples,
  intents,
  measures,
  moneyOK,
  outcome,
  phases,
  readiness,
  report,
  restore,
  roles,
  sampleNames,
  scenarios,
  shift,
  ticket,
  training,
  type State,
} from "./rehearsal";

const storageKey = "vilar-vtr-rehearsal-v1";
const when = (day: string) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const cost = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "CAD" });
const pct = (n: number) =>
  n.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
function read(today: string) {
  try {
    return restore(localStorage.getItem(storageKey), today);
  } catch {
    return create(today, 0);
  }
}
function exportRun(s: State) {
  const blob = new Blob(["\uFEFF", report(s)], {
    type: "text/plain;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Vilar-Test-Residence-Ensaio-" + phases[s.day][0] + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function Rehearsal({ today }: { today: string }) {
  const [s, set] = useState(() => read(today));
  const [error, fail] = useState(false),
    [reset, confirm] = useState(false);
  function update(values: Partial<State>) {
    const next = { ...s, ...values };
    set(next);
    confirm(false);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  const d = s.day,
    m = measures(s),
    ready = readiness(s),
    decision = outcome(s);
  const firstGap = ready.findIndex((v) => !v);
  const max = firstGap < 0 ? 5 : firstGap;
  const date = (n: number) => when(shift(s.start, n));
  function jump(day: number) {
    update({ day });
    window.scrollTo(0, 0);
  }
  function number(
    key: "minimum" | "target" | "ai" | "support" | "quote",
    label: string,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          min={
            key === "ai" || key === "support" ? 0 : key === "quote" ? 0.01 : 1
          }
          step={key === "minimum" || key === "target" ? 1 : 0.01}
          max={key === "target" ? 100 : key === "minimum" ? 9999 : 99999999}
          value={s[key]}
          onChange={(e) => update({ [key]: e.target.value })}
        />
      </label>
    );
  }
  function choose(
    key: "intent" | "owner" | "destination" | "sample",
    label: string,
    options: readonly string[],
  ) {
    return (
      <label>
        {label}
        <span className="va-select">
          <select
            value={s[key]}
            onChange={(e) =>
              update({
                [key]: e.target.value,
                ...(key === "intent" && e.target.value === intents[3]
                  ? { paid: false }
                  : {}),
              })
            }
          >
            {options.map((value, i) => (
              <option value={value} key={value}>
                {key === "sample" ? sampleNames[i] : value || "Selecionar"}
              </option>
            ))}
          </select>
          <ChevronDown size={16} />
        </span>
      </label>
    );
  }
  function toggle(key: "resolved" | "paid" | "critical", label: string) {
    return (
      <label className="vr-check">
        <input
          type="checkbox"
          checked={s[key]}
          disabled={key === "paid" && s.intent === intents[3]}
          onChange={(e) => update({ [key]: e.target.checked })}
        />
        {label}
      </label>
    );
  }
  const period = (a: number, b: number) => date(a) + " a " + date(b);
  return (
    <div className="vr">
      <div className="vr-title">
        <div>
          <small>
            <Building2 size={16} />
            FASE 3 <span>Ensaio com dados fictícios</span>
          </small>
          <h1>Vilar Test Residence</h1>
          <p>
            10 unidades · 1 gestor · 2 funcionários · 5 moradores · Complete
          </p>
        </div>
        <div className="vr-actions">
          <button className="va-btn" onClick={() => confirm(!reset)}>
            <RotateCcw size={16} />
            Recomeçar
          </button>
          <button className="va-btn primary" onClick={() => exportRun(s)}>
            <Download size={16} />
            Baixar relatório
          </button>
        </div>
      </div>
      {reset && (
        <div className="va-panel vr-reset">
          <p>Substituir apenas este ensaio e começar pela medição inicial?</p>
          <button className="va-btn" onClick={() => confirm(false)}>
            Cancelar
          </button>
          <button
            className="va-btn primary"
            onClick={() => {
              update(create(today));
              window.scrollTo(0, 0);
            }}
          >
            Iniciar passo a passo
          </button>
        </div>
      )}
      {error && (
        <p role="alert">
          O navegador bloqueou o salvamento local. Baixe o relatório antes de
          sair.
        </p>
      )}
      <div className="vr-path" role="group" aria-label="Etapas do piloto">
        {phases.map(([label, name, n], i) => (
          <button
            key={label}
            disabled={i > max && i > d}
            aria-current={i === d ? "step" : undefined}
            onClick={() => jump(i)}
          >
            <b>
              {i < d && ready[i] && <Check size={14} />}
              {label}
            </b>
            <span>{name}</span>
            <small>{i === 0 ? "30 dias anteriores" : date(n)}</small>
          </button>
        ))}
      </div>
      <div className="vr-body">
        <section className="va-panel vr-panel">
          <div className="vr-sub">
            <small>ETAPA {d + 1} DE 6</small>
            <small>
              {
                [
                  "Gestor · G01",
                  "Implantação",
                  "Morador, equipe e gestor",
                  "Produto e gestor",
                  "Comercial",
                  "Direção",
                ][d]
              }
            </small>
          </div>
          <h2>
            {
              [
                "Definir a medição",
                "Preparar a operação",
                "Testar um chamado completo",
                "Revisar a adoção",
                "Preparar a proposta",
                "Avaliar a expansão",
              ][d]
            }
          </h2>
          {d === 0 && (
            <>
              <p>
                Compare a mediana do tempo até a primeira resposta humana.
                Exclua confirmações automáticas e use a mesma regra nos dois
                períodos.
              </p>
              <label>
                Data fictícia do D0
                <input
                  type="date"
                  min="2000-01-01"
                  max="2099-12-31"
                  value={s.start}
                  onChange={(e) => {
                    const start = e.target.value;
                    if (/^20\d\d-/.test(start))
                      update({ start, deadline: shift(start, 37) });
                  }}
                />
              </label>
              <div className="vr-pair">
                {number("target", "Redução desejada (%)")}
                {number("minimum", "Mínimo por período")}
              </div>
              {!m.valid && (
                <p role="alert">
                  Use uma meta inteira de 1 a 100 e uma amostra mínima inteira
                  de 1 a 9.999.
                </p>
              )}
              <p>
                O exemplo usa 12 chamados anteriores. Se um dos períodos tiver
                menos chamados que o mínimo combinado, a conclusão será
                inconclusiva.
              </p>
            </>
          )}
          {d === 1 && (
            <>
              <p>
                Alterne entre os perfis e marque cada conferência simulada. Os
                60 dias do ensaio vão de {date(0)} a {date(59)}.
              </p>
              {training.map((label, i) => (
                <label key={label} className="vr-check">
                  <input
                    type="checkbox"
                    checked={s.setup[i]}
                    onChange={(e) =>
                      update({
                        setup: s.setup.map((v, j) =>
                          i === j ? e.target.checked : v,
                        ),
                      })
                    }
                  />
                  {label}
                </label>
              ))}
              <p>
                O teste de voz ao vivo continua pendente. Esta etapa cobre
                somente a simulação do interfone.
              </p>
            </>
          )}
          {d === 2 && (
            <>
              <p>
                VTR-007 · Unidade 101 · Vazamento na cozinha. Faça uma ação por
                vez, alternando os perfis.
              </p>
              {ticket.map(([role, time, action, result], i) => (
                <div className="vr-event" key={action}>
                  <b>
                    {role} · {time}
                  </b>
                  {s.ticket > i ? (
                    <span>{result}</span>
                  ) : (
                    <button
                      className="va-btn"
                      disabled={s.ticket !== i}
                      onClick={() => update({ ticket: i + 1 })}
                    >
                      {action}
                    </button>
                  )}
                </div>
              ))}
              {s.ticket >= 2 && (
                <p>
                  Primeira resposta humana em 35 minutos. O registro do D7 fica
                  fora dos 30 dias finais.
                </p>
              )}
            </>
          )}
          {d === 3 && (
            <>
              <p>
                No exemplo, quatro de cinco moradores usaram o portal. Dois
                chamados ficaram sem responsável no fim do turno.
              </p>
              <label>
                Ação corretiva
                <input
                  value={s.fix}
                  maxLength={220}
                  onChange={(e) => update({ fix: e.target.value })}
                />
              </label>
              <div className="vr-pair">
                {choose("owner", "Responsável", roles)}
                <label>
                  Prazo
                  <input
                    type="date"
                    min={shift(s.start, 30)}
                    max={shift(s.start, 60)}
                    value={s.deadline}
                    onChange={(e) => update({ deadline: e.target.value })}
                  />
                </label>
              </div>
              {toggle("resolved", "Correção conferida pelo gestor")}
              <p>
                Uma ação em aberto impede a recomendação de expansão neste
                ensaio.
              </p>
            </>
          )}
          {d === 4 && (
            <>
              <p>
                Valores mensais ilustrativos em dólares canadenses. Nenhuma
                proposta será enviada.
              </p>
              <div className="vr-pair">
                {number("ai", "IA (CAD)")}
                {number("support", "Suporte (CAD)")}
              </div>
              {number("quote", "Proposta mensal (CAD)")}
              {[s.quote, s.ai, s.support].every(moneyOK) && (
                <p>
                  Após IA e suporte, restam{" "}
                  <b>
                    {cost(Number(s.quote) - Number(s.ai) - Number(s.support))}
                  </b>{" "}
                  antes dos demais custos e impostos.
                </p>
              )}
              {choose("intent", "Intenção do gestor", intents)}
              {choose("destination", "Destino dos dados", destinations)}
            </>
          )}
          {d === 5 && (
            <>
              <p>
                Teste como a amostra, o pagamento e as falhas mudam a
                recomendação. Os exemplos abaixo alteram apenas o cenário final.
              </p>
              {s.intent === intents[3] && (
                <p>
                  O gestor recusou a contratação no D55. Revise essa etapa para
                  simular o pagamento.
                </p>
              )}
              <div className="vr-examples">
                {examples.map((title, i) => {
                  const ex = create(s.start, i);
                  return (
                    <button
                      key={title}
                      disabled={ex.paid && s.intent === intents[3]}
                      aria-pressed={
                        s.sample === ex.sample &&
                        s.paid === ex.paid &&
                        s.critical === ex.critical
                      }
                      onClick={() =>
                        update({
                          sample: ex.sample,
                          paid: ex.paid,
                          critical: ex.critical,
                        })
                      }
                    >
                      {title}
                    </button>
                  );
                })}
              </div>
              {choose("sample", "Amostra dos últimos 30 dias", scenarios)}
              <div className="vr-pair">
                {toggle("paid", "Contrato pago")}
                {toggle("critical", "Falha crítica aberta")}
              </div>
              <div
                className={"vr-result " + (decision.eligible ? "vr-ok" : "")}
                role="status"
              >
                <b>{decision.title}</b>
                {decision.reasons.map((reason) => (
                  <p key={reason}>{reason}</p>
                ))}
                {decision.eligible && (
                  <p>
                    O cenário atende aos critérios simulados. A decisão real
                    exige revisão e aceite da direção.
                  </p>
                )}
              </div>
              <p>
                Plano de dados do D55 · {s.destination}.{" "}
                {decision.eligible
                  ? "Reconfirmar o destino dos dados e registrar a decisão da direção."
                  : "Revisar pendências com G01 em " +
                    date(67) +
                    " ou executar o plano de saída."}
              </p>
            </>
          )}
          {d < 5 && (
            <div className="vr-next">
              {d > 0 && (
                <button className="va-btn" onClick={() => jump(d - 1)}>
                  Voltar
                </button>
              )}
              <button
                className="va-btn primary"
                disabled={d >= max}
                onClick={() => jump(d + 1)}
              >
                Avançar para {phases[d + 1][0]}
              </button>
            </div>
          )}
        </section>
        <div className="vr-summary">
          <section className="vr-metric">
            <small>
              <Timer size={17} />
              Primeira resposta humana
            </small>
            <strong>{d === 5 ? pct(m.drop) : m.baseMedian + " min"}</strong>
            <p>{d === 5 ? "de redução na mediana" : "Mediana de referência"}</p>
            {(
              [
                ["Base", m.baseMedian, period(-30, -1)],
                ["Últimos 30 dias", m.endMedian, period(30, 59)],
              ] as const
            ).map(([name, val, dates], i) => (
              <div className="vr-bars" key={name}>
                <div>
                  <b>{name}</b>
                  <b>{i === 1 && d < 5 ? "No D60" : val + " min"}</b>
                </div>
                <div className="vr-track">
                  <div
                    style={{
                      width:
                        (i === 1 && d < 5 ? 0 : (val / m.baseMedian) * 100) +
                        "%",
                    }}
                  />
                </div>
                <small>{dates}</small>
              </div>
            ))}
            <p>
              Meta de {s.target || "—"}% · {s.minimum || "—"} chamados por
              período
            </p>
            {d === 5 && (
              <b className="vr-tag">
                {!m.enough
                  ? "Amostra insuficiente"
                  : m.met
                    ? "Meta atingida"
                    : "Abaixo da meta"}
              </b>
            )}
          </section>
          <section className="va-panel vr-notes">
            <details>
              <summary>
                <ClipboardCheck size={17} />
                Conferir os tempos
              </summary>
              <p>
                Minutos até a primeira resposta humana em cada chamado fictício.
              </p>
              <p>
                Base ({before.length}) · {before.join(", ")}
              </p>
              {d === 5 && (
                <p>
                  Final ({m.final.length}) · {m.final.join(", ")}
                </p>
              )}
            </details>
            <p>
              <LockKeyhole size={16} />
              Este ensaio salva dados só neste navegador. Não ativa prédios,
              envia mensagens ou gera cobranças.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
