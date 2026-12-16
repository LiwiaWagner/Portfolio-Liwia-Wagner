import React, { useEffect } from "react";
import { MdTouchApp } from "react-icons/md";
import ProjectIntro from "../../components/projectIntro/ProjectIntro";
import { projectIntros } from "../../data/projectIntros";
import { backlog, WEIGHTS } from "./aiFinanceData";
import {
  COLORS,
  EFFORT_SPLIT,
  QUADRANT_COLORS,
  QuadrantChart,
  RankingChart,
  SCORE_BANDS,
  TimelineChart,
  VALUE_SPLIT,
} from "./AiFinanceCharts";
import "./../../components/projectIntro/projectIntro.css";
import "../../pages/projectPage.css";
import "./projectAiFinance.css";

/* ---Derived data: effort and quadrant for each use case */
const quadrantOf = (value, effort) => {
  if (value > VALUE_SPLIT) return effort < EFFORT_SPLIT ? "Quick wins" : "Strategic bets";
  return effort < EFFORT_SPLIT ? "Nice to have" : "Don't pursue";
};

const useCases = backlog.map((b) => {
  const effort = 6 - (b.feasibility + b.dataReadiness) / 2;
  return {
    ...b,
    effort,
    effortRaw: effort,
    quadrant: quadrantOf(b.value, effort),
    valuePlot: b.value, // adjusted below so equal points do not overlap
  };
});
// Spread out use cases that share exactly the same position.
const seen = {};
useCases.forEach((u) => {
  const key = `${u.effort}-${u.value}`;
  seen[key] = (seen[key] || 0) + 1;
  if (seen[key] > 1) {
    u.effort += 0.12 * (seen[key] - 1);
    u.valuePlot -= 0.12 * (seen[key] - 1);
  }
});

const QUADRANTS = [
  ["Quick wins", "High value, low effort. Start these first."],
  ["Strategic bets", "High value, high effort. Plan them and prepare the data."],
  ["Nice to have", "Lower value, low effort. Do them when there is spare capacity."],
  ["Don't pursue", "Lower value, high effort. Not worth the work for now."],
];

const FIT_TYPES = [
  {
    name: "Rule-based automation",
    when: "The steps are fixed and the data is structured. No judgement needed.",
    example: "Flagging duplicate payments, cleaning vendor records",
  },
  {
    name: "AI assistant",
    when: "A person decides, but spends time reading, searching or writing first.",
    example: "Drafting variance commentary, answering policy questions",
  },
  {
    name: "AI agent",
    when: "A multi-step task across several systems, with clear limits and a person approving the outcome.",
    example: "Investigating an invoice exception and proposing the fix",
  },
  {
    name: "Not yet",
    when: "The value is there, but the data or the process is not ready.",
    example: "Cash-flow forecasting, contract compliance checks",
  },
];

/* ---Roadmap: months 0–12, grouped by quadrant */
const ROADMAP = [
  { name: "Invoice exception agent", group: "Quick wins", start: 0, duration: 7, note: "Highest priority. See the execution plan below." },
  { name: "Collections prioritisation", group: "Quick wins", start: 0, duration: 4, note: "Runs alongside the invoice agent." },
  { name: "Month-end variance commentary", group: "Quick wins", start: 4, duration: 4, note: "Starts when the collections team is free." },
  { name: "Duplicate payment alerts", group: "Strategic bets", start: 3, duration: 3, note: "Rules first, done by the automation team." },
  { name: "Treasury data consolidation", group: "Data enabler", start: 3, duration: 5, note: "Unlocks cash-flow forecasting." },
  { name: "Cash-flow forecast support", group: "Strategic bets", start: 8, duration: 4, note: "Discovery once treasury data is ready." },
  { name: "Contract data extraction", group: "Data enabler", start: 6, duration: 5, note: "Unlocks contract-to-invoice checks next year." },
  { name: "Finance policy & T&E Q&A", group: "Nice to have", start: 8, duration: 3, note: "When AI delivery capacity frees up." },
  { name: "Expense receipt checks", group: "Nice to have", start: 9, duration: 3, note: "Reuses the document reading built for invoices." },
].map((r) => ({ ...r, color: QUADRANT_COLORS[r.group] }));

/* ---Execution plan for the invoice exception agent: weeks 0–30 */
const PHASES = [
  {
    name: "0 · Mobilise",
    start: 0,
    duration: 2,
    owner: "AI product lead with the Finance Director",
    steps: [
      "Name the sponsor (Finance Director) and the process owner (Head of AP)",
      "Set up the team: product lead, AP expert, two engineers, data analyst",
      "Agree success and stop criteria with the sponsor",
      "Measure the baseline: exceptions per month, minutes per exception, error rate",
    ],
    output: "Signed one-page charter with scope, team, baseline and success criteria",
  },
  {
    name: "1 · Discover & design",
    start: 2,
    duration: 4,
    owner: "AI product lead with AP clerks",
    steps: [
      "Shadow AP clerks and record how they solve each type of exception",
      "Analyse 6 months of exceptions: the five most common causes cover most of the volume",
      "Confirm read access to ERP, purchase orders and goods receipts",
      "Design the human approval step and the audit trail",
      "Privacy and risk review with Data & AI governance and Internal Control",
    ],
    output: "Process design, data access, approved risk assessment",
    gate: "Gate 0 · approve the pilot",
  },
  {
    name: "2 · Build & test",
    start: 6,
    duration: 6,
    owner: "Engineers with the AP expert",
    steps: [
      "Build the agent: collect the documents, explain the cause, propose a fix",
      "Connect to the ERP with read-only access; the agent never posts",
      "Test on 200 past exceptions with known answers",
      "Reach the agreed accuracy before any clerk sees it",
      "Clerks test the screens and the wording of suggestions",
    ],
    output: "Tested agent with a measured accuracy and an approved user flow",
  },
  {
    name: "3 · Pilot",
    start: 12,
    duration: 8,
    owner: "Process owner with team champions",
    steps: [
      "Launch with one AP team; train every clerk and name a champion",
      "Track usage, acceptance, escalations and handling time every week",
      "Weekly 30-minute review with clerks; fix the top issues each sprint",
      "Monthly report to the sponsor against the success criteria",
    ],
    output: "Pilot results compared with the baseline",
    gate: "Gate 1 · scale, change or stop",
  },
  {
    name: "4 · Scale",
    start: 20,
    duration: 10,
    owner: "Process owner with IT",
    steps: [
      "Roll out team by team, with training and a champion in each",
      "Set up support: who answers questions and who fixes issues",
      "Add monitoring and alerts for quality and system errors",
      "Update the AP process documentation and controls",
    ],
    output: "All AP teams live, support and monitoring in place",
    gate: "Gate 2 · business as usual",
  },
  {
    name: "5 · Run & improve",
    start: 30,
    duration: 4,
    owner: "Run team, reporting to the AI portfolio board",
    steps: [
      "Hand over to the run team with a clear support model",
      "Monthly quality check on a sample of 50 cases",
      "Track the realised benefits against the business case",
      "Share lessons with the portfolio board for the next use cases",
    ],
    output: "Benefits report and lessons learned",
  },
];
const PHASE_TYPES = [
  ["Prepare", "#d8c9a8"],
  ["Build & test", "#a7b5a2"],
  ["Live with users", COLORS.main],
  ["Run", "#6f8a6a"],
];
const PHASE_TYPE_OF = ["Prepare", "Prepare", "Build & test", "Live with users", "Live with users", "Run"];
const PHASE_COLORS = PHASE_TYPE_OF.map((t) => PHASE_TYPES.find(([n]) => n === t)[1]);
const phaseBars = PHASES.map((p, i) => ({
  name: p.name,
  start: p.start,
  duration: p.duration,
  color: PHASE_COLORS[i],
  note: p.gate ? `Ends with ${p.gate}` : p.output,
}));

const EXECUTION_RISKS = [
  ["No clear decision owner", "Sponsor and process owner named in the charter before any work starts."],
  ["Data access takes months", "Access requested in week 1; discovery runs in parallel."],
  ["Clerks don't trust the agent", "Clerks help design it, it explains every suggestion, and they always decide."],
  ["Scope grows during the build", "Only the five most common exception types in the first release."],
  ["Pilot never ends", "Gate dates and stop criteria fixed in the charter."],
];

const STAGES = [
  ["Idea", "Anyone in Finance can submit a pain point using a one-page template."],
  ["Assessed", "Scored on value, feasibility, data readiness and risk; best-fit approach chosen."],
  ["Business case", "Baseline measured, benefit and cost estimated, success and stop criteria agreed, owner named."],
  ["Pilot", "One team, 6–8 weeks, measured against the agreed criteria."],
  ["Scale or stop", "Scaled if the criteria are met; stopped and documented if not."],
];

const BOARD = [
  ["Chair & budget owner", "Global Finance Director"],
  ["Process owners", "Heads of AP, AR, FP&A, Treasury"],
  ["Risk & compliance", "Data & AI governance, Internal Control"],
  ["Delivery capacity", "IT / AI platform team"],
  ["Portfolio owner", "AI product lead (my role)"],
];

const PORTFOLIO_KPIS = [
  ["Time from idea to decision", "How long an idea waits before it is approved or rejected"],
  ["Share of use cases with agreed success criteria", "Should be 100% before any build starts"],
  ["Pilot-to-scale rate", "How many pilots reach production, and why the others stopped"],
  ["Hours released across the portfolio", "Sum of measured time savings from live use cases"],
  ["Adoption of live use cases", "Weekly active users as a share of the people the tool is for"],
];

const SubTitle = ({ number, children }) => (
  <div className="project-container-sub-title-grid">
    <div className="project-container-sub-title">
      <div className="project-content-number">{number}</div>
      <h3 className="project-content-sub-title">{children}</h3>
    </div>
  </div>
);

const Legend = ({ items }) => (
  <div className="aif-legend">
    {items.map(([label, color]) => (
      <span key={label}>
        <span className="aif-dot" style={{ background: color }} />
        {label}
      </span>
    ))}
  </div>
);

export const ProjectAiFinance = () => {
  useEffect(() => {
    document.body.style = "--background-color: var(--bc-light-project-id6)";
    return () => window.scrollTo(0, 0);
  }, []);

  const intro = projectIntros.find((project) => project.id === 6);
  const hoverHint =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: none)").matches
      ? "Tap a dot to see the details"
      : "Hover over a dot to see the details";

  return (
    <div className="project-main-container project-ai-finance-intro">
      <ProjectIntro projectIntro={intro} />

      <h1 className="project-content-main-title">Approach</h1>

      {/* ---01 DISCOVERY */}
      <SubTitle number="01">DISCOVERY</SubTitle>
      <p className="project-content-description">
        I started by collecting every AI request and idea from the Finance
        teams and turning each one into a comparable one-page use case: the
        process, the pain point, the volumes and time involved, and the data and
        systems it needs. Ten use cases passed this first filter and went into
        the backlog.
      </p>
      <p className="project-content-description">
        For each of the ten I then asked which kind of solution fits. Not every
        process needs AI, and not every AI use case needs an agent. Choosing the
        simplest approach that solves the problem keeps cost and risk down.
      </p>
      <div className="aif-block aif-grid-2">
        {FIT_TYPES.map((f) => (
          <div key={f.name} className="aif-tile">
            <div className="aif-tile-name">{f.name}</div>
            <p className="aif-small">{f.when}</p>
            <p className="aif-small aif-muted">e.g. {f.example}</p>
          </div>
        ))}
      </div>

      {/* ---02 PRIORITISATION */}
      <SubTitle number="02">PRIORITISATION</SubTitle>
      <p className="project-content-description">
        To compare very different ideas on the same scale, I scored each use
        case from 1 to 5 on four criteria, agreed the weights with the Finance
        leadership team and turned the result into a priority score out of 100.
        Risk counts in reverse: the lower the risk, the higher the score.
      </p>
      <div className="aif-block aif-grid-4">
        {[
          ["Value", WEIGHTS.value, "Hours saved, errors avoided, cash or control impact"],
          ["Feasibility", WEIGHTS.feasibility, "Maturity of the technique, integration effort"],
          ["Data readiness", WEIGHTS.dataReadiness, "Data exists, is accessible and owned"],
          ["Risk", WEIGHTS.risk, "Regulatory, financial and reputational exposure"],
        ].map(([name, w, text]) => (
          <div key={name} className="aif-tile">
            <div className="aif-tile-number">{Math.round(w * 100)}%</div>
            <div className="aif-tile-name">{name}</div>
            <p className="aif-xsmall aif-muted">{text}</p>
          </div>
        ))}
      </div>
      <p className="project-content-description">
        The weighted score gives each use case a single number to rank by. The
        top three, all scoring 75 or more, are the first candidates for
        delivery.
      </p>
      <div className="aif-block aif-chart">
        <h4 className="aif-chart-title">Priority score by use case</h4>
        <Legend items={SCORE_BANDS.map((b) => [b.name, b.color])} />
        <RankingChart data={useCases} />
      </div>
      <p className="project-content-description">
        The quadrant below puts every use case on two questions the leadership
        team cares about most: how much value it brings, and how much effort it
        takes to deliver. Effort combines feasibility and data readiness. The
        numbers match the ranking above.
      </p>
      <div className="aif-block aif-chart">
        <h4 className="aif-chart-title">Business value vs effort to deliver</h4>
        <p className="aif-hint">
          <span className="aif-hint-badge" aria-hidden="true">
            <MdTouchApp className="aif-hint-icon" />
          </span>
          {hoverHint}
        </p>
        <Legend items={SCORE_BANDS.map((b) => [b.name, b.color])} />
        <QuadrantChart data={useCases} />
      </div>
      <div className="aif-block aif-grid-2">
        {QUADRANTS.map(([name, text]) => (
          <div key={name} className="aif-tile">
            <div className="aif-tile-name">
              <span className="aif-dot" style={{ background: QUADRANT_COLORS[name] }} />
              {name}
            </div>
            <p className="aif-small aif-muted">{text}</p>
            <p className="aif-small">
              {useCases
                .filter((u) => u.quadrant === name)
                .map((u) => `#${u.rank} ${u.name}`)
                .join(" · ")}
            </p>
          </div>
        ))}
      </div>
      <p className="project-content-description">
        The score and the quadrant mostly agree. The exception is the Finance
        policy Q&A assistant: it ranks second because it is easy and safe, but
        its value is modest, so it sits in “nice to have” and waits behind the
        quick wins.
      </p>
      <div className="aif-block aif-table-wrap">
        <table className="aif-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Use case</th>
              <th>Area</th>
              <th>Best fit</th>
              <th className="aif-num">Value</th>
              <th className="aif-num">Feas.</th>
              <th className="aif-num">Data</th>
              <th className="aif-num">Risk</th>
              <th className="aif-num">Score</th>
              <th>Quadrant</th>
            </tr>
          </thead>
          <tbody>
            {useCases.map((b) => (
              <tr key={b.id}>
                <td>{b.rank}</td>
                <td className="aif-strong">{b.name}</td>
                <td>{b.area}</td>
                <td>{b.fit}</td>
                <td className="aif-num">{b.value}</td>
                <td className="aif-num">{b.feasibility}</td>
                <td className="aif-num">{b.dataReadiness}</td>
                <td className="aif-num">{b.risk}</td>
                <td className="aif-num aif-strong">{b.score}</td>
                <td>{b.quadrant}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---03 ROADMAP & EXECUTION */}
      <SubTitle number="03">ROADMAP & EXECUTION</SubTitle>
      <p className="project-content-description">
        The quadrant decides the shape of the roadmap. Quick wins start first.
        Strategic bets start with the data work they depend on. Nice-to-have
        items wait for spare capacity. The two use cases in “don’t pursue”, the
        vendor master clean-up and the revenue metrics assistant, stay off the
        roadmap: the first is handled by the master data team as part of normal
        work, and the second needs agreed metric definitions before AI can help.
        With one AI delivery team, no more than two AI use cases are built at
        the same time.
      </p>
      <div className="aif-block aif-chart">
        <h4 className="aif-chart-title">Twelve-month roadmap</h4>
        <Legend items={["Quick wins", "Strategic bets", "Nice to have", "Data enabler"].map((q) => [q, QUADRANT_COLORS[q]])} />
        <TimelineChart
          data={ROADMAP}
          max={12}
          ticks={[0, 3, 6, 9, 12]}
          tickFormatter={(m) => (m < 12 ? `Q${m / 3 + 1}` : "")}
          unitLabel="Months"
          yAxisWidth={165}
        />
      </div>

      <h4 className="project-content-sub-sub-title">WHY EXECUTION MATTERS</h4>
      <p className="project-content-description">
        Choosing the right use case is only half the work. Most AI initiatives
        that fail do not fail because of the model. They fail because nobody
        owns the decision, the data is not ready when the build starts, users
        were not involved, or the pilot runs on without anyone deciding to scale
        or stop it. A good strategy needs an execution plan just as concrete as
        the ranking.
      </p>
      <p className="project-content-description">
        Below is the plan for the highest-priority use case, the{" "}
        <b>invoice exception agent</b>, from the first week to business as
        usual. The same structure is reused for every use case in the roadmap.
      </p>
      <div className="aif-block aif-chart">
        <h4 className="aif-chart-title">Invoice exception agent · execution plan</h4>
        <Legend items={PHASE_TYPES} />
        <TimelineChart
          data={phaseBars}
          max={34}
          ticks={[0, 6, 12, 20, 30]}
          tickFormatter={(w) => `Week ${w}`}
          unitLabel="Weeks"
          yAxisWidth={120}
        />
      </div>
      <div className="project-content-description">
        {PHASES.map((p) => (
          <div key={p.name} className="aif-phase">
            <div className="aif-phase-head">
              <span className="aif-phase-name">{p.name}</span>
              <span className="aif-muted aif-small">
                {p.name.startsWith("5")
                  ? `From week ${p.start + 1}, ongoing`
                  : `Weeks ${p.start + 1}–${p.start + p.duration}`}
              </span>
            </div>
            <p className="aif-small aif-muted">Led by: {p.owner}</p>
            <ul className="aif-steps">
              {p.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="aif-small">
              <b>Output:</b> {p.output}
            </p>
            {p.gate && <p className="aif-gate-tag">{p.gate}</p>}
          </div>
        ))}
      </div>
      <h4 className="project-content-sub-sub-title">EXECUTION RISKS</h4>
      <div className="project-content-description">
        <table className="aif-table aif-table-plain">
          <tbody>
            {EXECUTION_RISKS.map(([risk, action]) => (
              <tr key={risk}>
                <td className="aif-strong">{risk}</td>
                <td>{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---04 GOVERNANCE */}
      <SubTitle number="04">GOVERNANCE</SubTitle>
      <p className="project-content-description">
        A one-off ranking gets out of date quickly. To keep the backlog alive,
        every idea moves through the same five stages, and a small board meets
        once a month to decide what moves forward, what waits and what stops.
      </p>
      <div className="aif-block aif-grid-3">
        {STAGES.map(([name, text], i) => (
          <div key={name} className="aif-tile">
            <div className="aif-tile-number">{String(i + 1).padStart(2, "0")}</div>
            <div className="aif-tile-name">{name}</div>
            <p className="aif-small aif-muted">{text}</p>
          </div>
        ))}
      </div>
      <h4 className="project-content-sub-sub-title">AI PORTFOLIO BOARD</h4>
      <div className="project-content-description">
        <table className="aif-table aif-table-plain">
          <tbody>
            {BOARD.map(([role, who]) => (
              <tr key={role}>
                <td>{role}</td>
                <td className="aif-strong">{who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4 className="project-content-sub-sub-title">BEFORE ANY USE CASE GOES LIVE</h4>
      <p className="project-content-description">
        Adoption is planned, not hoped for. No use case launches without:
      </p>
      <ul className="project-content-description aif-list">
        <li>
          <b>Success metrics and a baseline</b>, measured before the build, so
          the result can be compared with the starting point.
        </li>
        <li>
          <b>An adoption plan:</b> users involved in the design, a champion in
          each team, training, and a feedback button in the tool.
        </li>
        <li>
          <b>A simple dashboard</b> that tracks usage, quality and time saved
          against the targets from the business case.
        </li>
        <li>
          <b>A named owner</b> who decides at each stage gate whether to scale,
          change or stop.
        </li>
      </ul>
      <h4 className="project-content-sub-sub-title">HOW THE PORTFOLIO IS MEASURED</h4>
      <p className="project-content-description">
        Each live use case has its own success metrics. On top of that, the
        board tracks whether the process itself works:
      </p>
      <div className="project-content-description">
        <table className="aif-table aif-table-plain">
          <tbody>
            {PORTFOLIO_KPIS.map(([kpi, text]) => (
              <tr key={kpi}>
                <td className="aif-strong">{kpi}</td>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="content-separator"></div>
      <p className="project-content-description">
        <b>Outcome:</b> instead of a list of unrelated AI ideas, the Finance
        leadership team gets a ranked backlog, a clear choice between
        automation, assistants and agents for each process, a roadmap that fits
        the delivery capacity, a concrete execution plan for each use case, and
        a monthly routine to keep it all up to date.
      </p>
      <p className="project-content-description aif-small aif-muted">
        Personal project. The company, figures and data are illustrative and do
        not come from any employer.
      </p>
    </div>
  );
};
