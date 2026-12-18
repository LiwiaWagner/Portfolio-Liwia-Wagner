import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import RevealChart from "../../components/revealChart/RevealChart";

// Colours taken from the page palette (see projectDebtCollection.css).
export const COLORS = {
  main: "#2f4a42",
  mid: "#5f8374",
  light: "#a3b9ae",
  grey: "#9a9a9a",
  grid: "rgba(47, 74, 66, 0.15)",
};

// Non-payment risk bands: the darker the colour, the higher the risk.
export const RISK_BANDS = [
  { name: "High risk (60+)", min: 60, color: "#2f4a42" },
  { name: "Medium (40–59)", min: 40, color: "#5f8374" },
  { name: "Low (below 40)", min: 0, color: "#a3b9ae" },
];
export const riskBand = (risk) => RISK_BANDS.find((b) => risk >= b.min);

// Action quadrants: risk of non-payment vs invoice value.
// The value axis is logarithmic, so small and large invoices both stay readable.
export const RISK_SPLIT = 50;
export const VALUE_SPLIT = 20; // EUR k
const RISK_RANGE = [0, 100];
const LOG_RANGE = [Math.log10(2), Math.log10(200)]; // EUR 2k – 200k, split at 20k in the middle
const LOG_SPLIT = Math.log10(VALUE_SPLIT);

export const actionOf = (risk, amount) => {
  if (risk >= RISK_SPLIT) return amount >= VALUE_SPLIT ? "Call first" : "Firm reminder";
  return amount >= VALUE_SPLIT ? "Personal follow-up" : "Automated reminder";
};

export const ACTION_TEXT = {
  "Call first": "#2f4a42",
  "Firm reminder": "#4a6a5d",
  "Personal follow-up": "#6f877d",
  "Automated reminder": "#858585",
};

const QUADRANT_FILL = "#dce5e0";
const PAGE_BG = "#e9eeeb";

const axis = { stroke: COLORS.grid, tickLine: false };
const tick = { fill: "#4a4a4a", fontSize: 11 };
const isNarrow = () => typeof window !== "undefined" && window.innerWidth < 600;
const eur = (k) => `€${k >= 100 ? Math.round(k) : k.toFixed(1)}k`;

function Box({ label, children }) {
  return (
    <div className="dca-tooltip">
      {label && <p className="dca-tooltip-title">{label}</p>}
      {children}
    </div>
  );
}

/* Category labels for horizontal bar charts: right-aligned next to the bars,
   wrapped onto two lines if long; a leading "#n" is shown in bold. */
const wrapWords = (text, maxChars) => {
  const lines = [];
  let line = "";
  text.split(" ").forEach((word) => {
    if ((line + " " + word).trim().length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = (line + " " + word).trim();
    }
  });
  if (line) lines.push(line);
  return lines;
};

const makeLabelTick = (width) =>
  function LabelTick({ x, y, payload }) {
    const lines = wrapWords(String(payload.value), Math.floor((width - 10) / 6));
    const lineHeight = 13;
    const top = y - ((lines.length - 1) * lineHeight) / 2;
    return (
      <text x={x} y={top} textAnchor="end" dominantBaseline="middle" fill="#4a4a4a" fontSize={11}>
        {lines.map((l, i) => {
          const m = i === 0 ? l.match(/^(#\d+)(\s.*)?$/) : null;
          return (
            <tspan key={i} x={x} dy={i === 0 ? 0 : lineHeight}>
              {m ? (
                <>
                  <tspan fontWeight={700}>{m[1]}</tspan>
                  {m[2] || ""}
                </>
              ) : (
                l
              )}
            </tspan>
          );
        })}
      </text>
    );
  };

/* ---Risk vs invoice value: four action quadrants */
export function ActionQuadrant({ data, labelTop = 10 }) {
  const rows = data.map((d) => ({ ...d, logAmount: Math.log10(d.amount) }));
  const quadLabel = (value, position) => ({
    value,
    position,
    fill: ACTION_TEXT[value],
    fontSize: 13,
    fontWeight: 700,
  });
  const area = { fill: QUADRANT_FILL, fillOpacity: 0.9, stroke: PAGE_BG, strokeWidth: 3 };
  const [x0, x1] = LOG_RANGE;
  const [y0, y1] = RISK_RANGE;

  return (
    <div className="dca-quadrant">
      <div className="dca-axis-y" style={{ height: 380 }}>
        <span>Risk of non-payment →</span>
      </div>
      <div className="dca-quadrant-plot">
        <RevealChart height={380}>
<ResponsiveContainer width="100%" height={380}>
          <ScatterChart margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <ReferenceArea x1={x0} x2={LOG_SPLIT} y1={RISK_SPLIT} y2={y1} {...area} label={quadLabel("Firm reminder", "insideTopLeft")} />
            <ReferenceArea x1={LOG_SPLIT} x2={x1} y1={RISK_SPLIT} y2={y1} {...area} label={quadLabel("Call first", "insideTopRight")} />
            <ReferenceArea x1={x0} x2={LOG_SPLIT} y1={y0} y2={RISK_SPLIT} {...area} label={quadLabel("Automated reminder", "insideBottomLeft")} />
            <ReferenceArea x1={LOG_SPLIT} x2={x1} y1={y0} y2={RISK_SPLIT} {...area} label={quadLabel("Personal follow-up", "insideBottomRight")} />
            <XAxis type="number" dataKey="logAmount" domain={LOG_RANGE} stroke="none" tick={false} height={4} />
            <YAxis type="number" dataKey="risk" domain={RISK_RANGE} stroke="none" tick={false} width={4} />
            <ZAxis range={[110, 110]} />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <Box label={`#${d.rank} ${d.client} · ${d.id}`}>
                    <p>
                      {actionOf(d.risk, d.amount)} · risk <b>{d.risk}</b> ({riskBand(d.risk).name})
                    </p>
                    <p>
                      Invoice value: <b>{eur(d.amount)}</b> · amount at risk <b>{eur(d.atRisk)}</b>
                    </p>
                    <p>
                      {d.daysOverdue} days overdue · tone: {d.tone}
                    </p>
                  </Box>
                );
              }}
            />
            <Scatter animationDuration={900} animationEasing="ease-out" data={rows} fillOpacity={0.9}>
              {rows.map((d) => (
                <Cell key={d.id} fill={riskBand(d.risk).color} />
              ))}
              <LabelList
                dataKey="rank"
                position="top"
                offset={8}
                formatter={(v) => (v <= labelTop ? `#${v}` : "")}
                fill="#1a1a1a"
                fontSize={11}
                fontWeight={600}
              />
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
</RevealChart>
        <div className="dca-axis-x">Invoice value →</div>
      </div>
    </div>
  );
}

/* ---Today's worklist: invoices ranked by the amount at risk */
export function WorklistChart({ data }) {
  const width = isNarrow() ? 130 : 200;
  const rows = data.map((d) => ({ ...d, label: `#${d.rank} ${d.client} · ${d.id}` }));
  return (
    <RevealChart height={rows.length * 34 + 40}>
<ResponsiveContainer width="100%" height={rows.length * 34 + 40}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 44, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={COLORS.grid} />
        <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `€${v}k`} {...axis} tick={tick} />
        <YAxis type="category" dataKey="label" width={width} {...axis} tick={makeLabelTick(width)} />
        <Tooltip
          cursor={{ fill: "rgba(47, 74, 66, 0.06)" }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <Box label={d.label}>
                <p>
                  Amount at risk <b>{eur(d.atRisk)}</b> = invoice {eur(d.amount)} × risk {d.risk}%
                </p>
                <p>
                  {actionOf(d.risk, d.amount)} · {d.daysOverdue} days overdue · tone: {d.tone}
                </p>
              </Box>
            );
          }}
        />
        <Bar animationDuration={900} animationEasing="ease-out" dataKey="atRisk" barSize={16} label={{ position: "right", fill: "#4a4a4a", fontSize: 11, formatter: (v) => eur(v) }}>
          {rows.map((d) => (
            <Cell key={d.id} fill={riskBand(d.risk).color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
</RevealChart>
  );
}

/* ---Share of the money at risk reached after n invoices */
export function LiftChart({ data, capacity }) {
  return (
    <RevealChart height={320}>
<ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 10, right: 16, bottom: 10, left: 0 }}>
        <CartesianGrid vertical={false} stroke={COLORS.grid} />
        <XAxis
          dataKey="n"
          type="number"
          domain={[0, data.length - 1]}
          ticks={[0, 15, 30, 45, 60]}
          {...axis}
          tick={tick}
          label={{ value: "Invoices worked", position: "insideBottom", offset: -6, fill: "#4a4a4a", fontSize: 11 }}
        />
        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} width={44} {...axis} tick={tick} />
        <ReferenceLine
          x={capacity}
          stroke={COLORS.main}
          strokeDasharray="4 4"
          label={{ value: "One collector's day", position: "insideTopLeft", fill: COLORS.main, fontSize: 11, offset: 8 }}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <Box label={`After ${d.n} invoices`}>
                <p>
                  Agent's order: <b>{d.agent}%</b> of the money at risk
                </p>
                <p>
                  Excel order: <b>{d.excel}%</b>
                </p>
              </Box>
            );
          }}
        />
        <Line animationDuration={1400} animationEasing="ease-out" type="monotone" dataKey="agent" stroke={COLORS.main} strokeWidth={2.5} dot={false} />
        <Line animationDuration={1400} animationEasing="ease-out" type="monotone" dataKey="excel" stroke={COLORS.grey} strokeWidth={2} strokeDasharray="5 4" dot={false} />
      </LineChart>
    </ResponsiveContainer>
</RevealChart>
  );
}

/* ---DSO: baseline vs the target in the business case */
export function DsoChart({ data, goLive }) {
  return (
    <RevealChart height={300}>
<ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={COLORS.grid} />
        <XAxis dataKey="month" {...axis} tick={tick} />
        <YAxis domain={[50, 75]} ticks={[50, 55, 60, 65, 70, 75]} width={44} {...axis} tick={tick} />
        <ReferenceLine
          x={goLive}
          stroke={COLORS.main}
          strokeDasharray="4 4"
          label={{ value: "Agent goes live", position: "insideTopRight", fill: COLORS.main, fontSize: 11, offset: 8 }}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <Box label={d.month}>
                <p>
                  Without the agent: <b>{d.baseline} days</b>
                </p>
                <p>
                  Target with the agent: <b>{d.target} days</b>
                </p>
              </Box>
            );
          }}
        />
        <Line animationDuration={1400} animationEasing="ease-out" type="monotone" dataKey="baseline" stroke={COLORS.grey} strokeWidth={2} strokeDasharray="5 4" dot={false} />
        <Line animationDuration={1400} animationEasing="ease-out" type="monotone" dataKey="target" stroke={COLORS.main} strokeWidth={2.5} dot={{ r: 3, fill: COLORS.main }} />
      </LineChart>
    </ResponsiveContainer>
</RevealChart>
  );
}

/* ---Minutes per invoice: before vs with the agent, stacked by activity */
export function TimeChart({ data, parts }) {
  const width = isNarrow() ? 90 : 110;
  return (
    <RevealChart height={data.length * 46 + 40}>
<ResponsiveContainer width="100%" height={data.length * 46 + 40}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 44, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={COLORS.grid} />
        <XAxis type="number" domain={[0, 20]} ticks={[0, 5, 10, 15, 20]} tickFormatter={(v) => `${v} min`} {...axis} tick={tick} />
        <YAxis type="category" dataKey="name" width={width} {...axis} tick={makeLabelTick(width)} />
        <Tooltip
          cursor={{ fill: "rgba(47, 74, 66, 0.06)" }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            const total = parts.reduce((sum, [key]) => sum + (d[key] || 0), 0);
            return (
              <Box label={`${d.name} · ${total} min`}>
                {parts
                  .filter(([key]) => d[key])
                  .map(([key, label]) => (
                    <p key={key}>
                      {label}: <b>{d[key]} min</b>
                    </p>
                  ))}
              </Box>
            );
          }}
        />
        {parts.map(([key, , color], i) => (
          <Bar animationDuration={900} animationEasing="ease-out" key={key} dataKey={key} stackId="t" fill={color} barSize={22}>
            {i === parts.length - 1 && (
              <LabelList
                position="right"
                fill="#4a4a4a"
                fontSize={11}
                fontWeight={600}
                valueAccessor={(entry) => {
                  const p = entry.payload || entry;
                  return `${parts.reduce((sum, [k]) => sum + (p[k] || 0), 0)} min`;
                }}
              />
            )}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
</RevealChart>
  );
}
