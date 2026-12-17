import React, { useEffect } from "react";
import { MdTouchApp } from "react-icons/md";
import ProjectIntro from "../../components/projectIntro/ProjectIntro";
import { projectIntros } from "../../data/projectIntros";
import { dso, invoices, lift, WEIGHTS } from "./dcaData";
import {
  ACTION_TEXT,
  actionOf,
  ActionQuadrant,
  COLORS,
  DsoChart,
  LiftChart,
  RISK_BANDS,
  TimeChart,
  WorklistChart,
} from "./DebtCollectionCharts";
import "./../../components/projectIntro/projectIntro.css";
import "../../pages/projectPage.css";
import "./projectDebtCollection.css";

/* ---How much one collector handles in a day (used in the lift chart) */
const DAILY_CAPACITY = 15;
const reach = lift[DAILY_CAPACITY];

const BASELINE = [
  ["20 min", "On average to analyse one unpaid invoice and write to the client"],
  ["3", "Systems to switch between: Salesforce, NetSuite and HighRadius"],
  ["1,200+", "Overdue invoices on one Excel list, sorted by invoice date"],
  ["0", "Agreed definition of what makes an invoice risky"],
];

const SYSTEMS = [
  ["NetSuite", "ERP", "The invoice, amount, due date and the client's payment history"],
  ["Salesforce", "CRM", "Emails and notes from the client, account owner and contract details"],
  ["HighRadius", "Collections platform", "Earlier reminders, promises to pay and open disputes"],
];

/* ---Minutes per invoice, before and with the agent (stacked by activity) */
const TIME_SPLIT = [
  { name: "Before", collect: 11, analyse: 4, write: 5, review: 0, send: 0 },
  { name: "With the agent", collect: 0, analyse: 0, write: 0, review: 4, send: 1 },
];
const TIME_PARTS = [
  ["collect", "Collect data from 3 systems", "#5a4532"],
  ["analyse", "Analyse and decide", "#9c7b5b"],
  ["write", "Write the message", "#cbb79c"],
  ["review", "Review the agent's summary and draft", "#7d6249"],
  ["send", "Copy, adjust and send", "#d9cbb6"],
];

const SIGNALS = [
  ["Payment history", WEIGHTS.history, "Share of the client's invoices paid late in the last 12 months"],
  ["Tone of voice", WEIGHTS.tone, "How the client writes in the latest emails in the CRM"],
  ["Days overdue", WEIGHTS.overdue, "The longer it waits, the harder it is to collect"],
  ["Open dispute", WEIGHTS.dispute, "The client questions the amount or the service"],
  ["Client profile", WEIGHTS.profile, "New client, earlier write-offs, payment terms"],
];

const TONES = [
  ["Cooperative", "Gives a payment date or asks for a copy of the invoice.", "Lowers the risk"],
  ["Neutral", "Short, factual replies without a commitment.", "No change"],
  ["Evasive", "Repeated “we are checking internally”, new contacts every time, promises that are not kept.", "Raises the risk the most"],
  ["Disputing", "Questions the amount, the service or the contract.", "Sent to the account manager first"],
  ["No reply", "No answer after two reminders.", "Raises the risk"],
];

const ACTIONS = [
  ["Call first", "High risk, high value. The collector calls the client the same day; the agent prepares a summary and talking points."],
  ["Firm reminder", "High risk, lower value. The agent drafts a firm reminder; the collector approves and sends it in one batch."],
  ["Personal follow-up", "Low risk, high value. A friendly personal email from the collector to protect the relationship."],
  ["Automated reminder", "Low risk, low value. The standard reminder sequence, no collector time needed."],
];

const AGENT_STEPS = [
  ["Collect", "Every night the agent pulls invoices and payment history from NetSuite, client emails from Salesforce, and reminders, promises to pay and disputes from HighRadius."],
  ["Score", "Each overdue invoice gets a risk score from 0 to 100, with the three main reasons behind it."],
  ["Rank", "Invoices are ranked by the amount at risk: invoice value × risk of non-payment."],
  ["Assign", "The ranked list is split into a daily worklist for each collector, based on their clients and capacity."],
  ["Prepare", "For every invoice the agent writes a short summary, suggests the next action and drafts the message in the tone most likely to get it paid."],
  ["Review & send", "The collector reads the summary and the draft, checks it, copies it into the reply and sends it. The outcome feeds the next night's scores."],
];

const GUARDRAILS = [
  ["A person always decides", "The agent never contacts a client by itself. Every message is reviewed and sent by a collector."],
  ["Every score is explained", "Collectors see why an invoice is high risk, so they can challenge the score."],
  ["Disputes go to the right person", "Invoices with an open dispute are routed to the account manager, not chased."],
  ["No sensitive data leaks out", "Drafts only use information meant for that client. The collector reads every message before it is sent, because it is built from financial and personal data."],
  ["Firm, never threatening", "Drafts follow the company's collection policy and approved wording."],
  ["Data stays in-house", "Emails and payment data are processed inside the company's data platform."],
];

const KPIS = [
  ["Days sales outstanding (DSO)", "68 days", "60 days", "Main result: cash comes in faster"],
  ["Written-off invoices per quarter", "38", "26", "Main result: less money lost"],
  ["High-risk value contacted within 3 days", "~35%", "90%", "Leading indicator: the right invoices first"],
  ["Time to handle one invoice", "20 min", "5 min", "Main result: collector time released"],
  ["Worklist actioned each day", "–", "85%+", "Adoption: the team works from the agent's list"],
  ["Drafts sent with light or no edits", "–", "70%+", "Adoption: trust in the drafts"],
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
  <div className="dca-legend">
    {items.map(([label, color]) => (
      <span key={label}>
        <span className="dca-dot" style={{ background: color }} />
        {label}
      </span>
    ))}
  </div>
);

const HoverHint = ({ text }) => (
  <p className="dca-hint">
    <span className="dca-hint-badge" aria-hidden="true">
      <MdTouchApp className="dca-hint-icon" />
    </span>
    {text}
  </p>
);

export const ProjectDebtCollection = () => {
  useEffect(() => {
    document.body.style = "--background-color: var(--bc-light-project-id7)";
    return () => window.scrollTo(0, 0);
  }, []);

  const intro = projectIntros.find((project) => project.id === 7);
  const touch =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: none)").matches;
  const riskLegend = RISK_BANDS.map((b) => [b.name, b.color]);
  const top10 = invoices.slice(0, 10);

  return (
    <div className="project-main-container project-debt-collection-intro">
      <ProjectIntro projectIntro={intro} />

      <h1 className="project-content-main-title">Approach</h1>

      {/* ---01 DISCOVERY */}
      <SubTitle number="01">DISCOVERY</SubTitle>
      <p className="project-content-description">
        I would start by sitting with the collectors and timing how they work.
        Every overdue invoice is on one Excel list, sorted by invoice date and
        nothing else. For each row, a collector switches between three systems
        to collect what they need, reads it all, decides what to do and then
        writes the message to the client. On average this takes{" "}
        <b>20 minutes per invoice</b>, most of it spent collecting information
        rather than talking to the client.
      </p>
      <div className="dca-block dca-grid-4">
        {BASELINE.map(([number, text]) => (
          <div key={text} className="dca-tile">
            <div className="dca-tile-number">{number}</div>
            <p className="dca-xsmall dca-muted">{text}</p>
          </div>
        ))}
      </div>
      <h4 className="project-content-sub-sub-title">THREE SYSTEMS FOR ONE INVOICE</h4>
      <div className="project-content-description">
        <table className="dca-table dca-table-plain">
          <tbody>
            {SYSTEMS.map(([system, type, what]) => (
              <tr key={system}>
                <td>
                  <span className="dca-strong">{system}</span>
                  <span className="dca-muted"> · {type}</span>
                </td>
                <td>{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="project-content-description">
        This gives the project two goals. The first is time: let the agent
        collect the information from all three systems and prepare the
        message, so the collector only reviews it. The second is order: work
        on the invoices that matter most first.
      </p>
      <p className="project-content-description">
        The list treats a large invoice from a client who has stopped replying
        the same way as a small invoice from a client who always pays a week
        late. The real question is not “which invoice is next on the list”,
        but “which invoice puts the most money at risk if we do not act today”.
      </p>
      <p className="project-content-description">
        To answer it, I would run workshops with the VP of Accounting and the
        senior collectors to agree what makes an invoice risky: look back at
        invoices that were paid very late or written off, and list the warning
        signs the experienced collectors recognise first.
      </p>

      {/* ---02 RISK SCORING */}
      <SubTitle number="02">RISK SCORING</SubTitle>
      <p className="project-content-description">
        Five signals come out of the workshops. Each one is turned into a value
        between 0 and 1, weighted as agreed with the VP of Accounting, and added
        up into a risk of non-payment score from 0 to 100.
      </p>
      <div className="dca-block dca-grid-5">
        {SIGNALS.map(([name, w, text]) => (
          <div key={name} className="dca-tile">
            <div className="dca-tile-number">{Math.round(w * 100)}%</div>
            <div className="dca-tile-name">{name}</div>
            <p className="dca-xsmall dca-muted">{text}</p>
          </div>
        ))}
      </div>
      <h4 className="project-content-sub-sub-title">READING THE TONE OF VOICE</h4>
      <p className="project-content-description">
        Payment history shows what a client did in the past. The emails show
        what is happening now. A language model reads the latest messages
        between the client and the company in the CRM and puts them into one
        of five groups. Collectors check a sample of the results before the
        tone is used in the score.
      </p>
      <div className="dca-block">
        <table className="dca-table">
          <thead>
            <tr>
              <th>Tone</th>
              <th>What it looks like</th>
              <th>Effect on the score</th>
            </tr>
          </thead>
          <tbody>
            {TONES.map(([tone, looks, effect]) => (
              <tr key={tone}>
                <td className="dca-strong">{tone}</td>
                <td>{looks}</td>
                <td>{effect}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---03 PRIORITISATION & ORCHESTRATION */}
      <SubTitle number="03">PRIORITISATION</SubTitle>
      <p className="project-content-description">
        Risk alone is not enough to decide what comes first. A high-risk
        invoice of €3k matters less than a medium-risk invoice of €120k. So the
        agent ranks invoices by the <b>amount at risk</b>: the invoice value
        multiplied by the risk of non-payment.
      </p>
      <p className="project-content-description">
        The quadrant below shows a sample of 60 overdue invoices. Risk and value
        together decide the type of action. The numbers show the top ten of the
        ranking.
      </p>
      <div className="dca-block dca-chart">
        <h4 className="dca-chart-title">Risk of non-payment vs invoice value</h4>
        <HoverHint text={touch ? "Tap a dot to see the details" : "Hover over a dot to see the details"} />
        <Legend items={riskLegend} />
        <ActionQuadrant data={invoices} />
      </div>
      <div className="dca-block dca-grid-2">
        {ACTIONS.map(([name, text]) => (
          <div key={name} className="dca-tile">
            <div className="dca-tile-name" style={{ color: ACTION_TEXT[name] }}>
              {name}
            </div>
            <p className="dca-small dca-muted">{text}</p>
            <p className="dca-small">
              {invoices.filter((d) => actionOf(d.risk, d.amount) === name).length} of 60 invoices
            </p>
          </div>
        ))}
      </div>
      <p className="project-content-description">
        The top of the ranking becomes the day's worklist. Each collector opens
        the tool in the morning and starts with the invoices where the most
        money is at risk.
      </p>
      <div className="dca-block dca-chart">
        <h4 className="dca-chart-title">Today's worklist · top ten by amount at risk</h4>
        <Legend items={riskLegend} />
        <WorklistChart data={top10} />
      </div>

      <h4 className="project-content-sub-sub-title">HOW THE AGENT ORGANISES THE WORK</h4>
      <p className="project-content-description">
        The agent does the preparation, so collectors spend their time talking
        to clients. Every night it runs the same six steps:
      </p>
      <div className="dca-block dca-grid-3">
        {AGENT_STEPS.map(([name, text], i) => (
          <div key={name} className="dca-tile">
            <div className="dca-tile-number">{String(i + 1).padStart(2, "0")}</div>
            <div className="dca-tile-name">{name}</div>
            <p className="dca-small dca-muted">{text}</p>
          </div>
        ))}
      </div>
      <p className="project-content-description">
        Working in this order changes what a day of work achieves. In the
        sample, one collector's day of {DAILY_CAPACITY} invoices reaches{" "}
        <b>{Math.round(reach.agent)}%</b> of all the money at risk when they
        follow the agent's ranking, compared with{" "}
        <b>{Math.round(reach.excel)}%</b> when they follow the old Excel list.
      </p>
      <div className="dca-block dca-chart">
        <h4 className="dca-chart-title">Share of the money at risk reached</h4>
        <Legend
          items={[
            ["Agent's ranking", COLORS.main],
            ["Old Excel order", COLORS.grey],
          ]}
        />
        <LiftChart data={lift} capacity={DAILY_CAPACITY} />
      </div>

      <h4 className="project-content-sub-sub-title">GUARDRAILS</h4>
      <div className="project-content-description">
        <table className="dca-table dca-table-plain">
          <tbody>
            {GUARDRAILS.map(([rule, text]) => (
              <tr key={rule}>
                <td className="dca-strong">{rule}</td>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---04 MEASURING SUCCESS */}
      <SubTitle number="04">MEASURING SUCCESS</SubTitle>
      <p className="project-content-description">
        Success is agreed with the VP of Accounting before the build. The
        first result is <b>time</b>: from 20 minutes to about 5 minutes per
        invoice, because the agent collects the information and drafts the
        message. The other two are business results: <b>lower DSO</b>, so cash
        comes in faster, and <b>fewer written-off invoices</b>, so less money
        is lost. Because those two move slowly, the team also tracks leading
        indicators that show within weeks whether the agent is used and
        working.
      </p>
      <div className="dca-block dca-table-wrap">
        <table className="dca-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="dca-num">Baseline</th>
              <th className="dca-num">Target</th>
              <th>Why it matters</th>
            </tr>
          </thead>
          <tbody>
            {KPIS.map(([kpi, base, target, why]) => (
              <tr key={kpi}>
                <td className="dca-strong">{kpi}</td>
                <td className="dca-num">{base}</td>
                <td className="dca-num dca-strong">{target}</td>
                <td>{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="dca-block dca-chart">
        <h4 className="dca-chart-title">Minutes per invoice · before vs with the agent</h4>
        <Legend items={TIME_PARTS.map(([, label, color]) => [label, color])} />
        <TimeChart data={TIME_SPLIT} parts={TIME_PARTS} />
      </div>
      <p className="project-content-description">
        The DSO target in the business case assumes a gradual effect: the
        first month goes into adoption, and the full effect shows after about
        five months, once the worklist is part of the daily routine.
      </p>
      <div className="dca-block dca-chart">
        <h4 className="dca-chart-title">DSO in days · baseline vs target</h4>
        <Legend
          items={[
            ["Target with the agent", COLORS.main],
            ["Without the agent", COLORS.grey],
          ]}
        />
        <DsoChart data={dso} goLive="Mar" />
      </div>
      <h4 className="project-content-sub-sub-title">ADOPTION</h4>
      <ul className="project-content-description dca-list">
        <li>
          <b>Built with the collectors</b>: the warning signs, the actions and
          the wording of the drafts come from the people who use the tool.
        </li>
        <li>
          <b>Fits the existing day</b>: one worklist each morning instead of a
          new process to learn.
        </li>
        <li>
          <b>Override is always possible</b>: when a collector disagrees with a
          score, they change it and add a reason, which improves the next
          version of the score.
        </li>
        <li>
          <b>Weekly review</b> with the VP of Accounting on DSO, write-offs and
          the adoption metrics above.
        </li>
      </ul>
      <div className="content-separator"></div>
      <p className="project-content-description">
        <b>Outcome:</b> instead of an unsorted list of unpaid invoices, the
        Debt Collection team gets an agreed definition of risk, a daily
        worklist ranked by the money at risk, and for every invoice a summary
        from three systems, a recommended action and a draft reply. Handling
        one invoice drops from 20 minutes to about 5, and success is measured
        by DSO and written-off invoices.
      </p>
      <p className="project-content-description dca-small dca-muted">
        Personal project. The company, client names, invoices and figures are
        illustrative and are not real company data.
      </p>
    </div>
  );
};
