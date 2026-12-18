import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceArea,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import RevealChart from "../../components/revealChart/RevealChart";

// Colours taken from the page palette (see projectAiFinance.css).
export const COLORS = {
  main: "#34495e",
  mid: "#6c8398",
  light: "#a9b8c6",
  grey: "#9a9a9a",
  sand: "#c4cfc6",
  warm: "#4d6377",
  grid: "rgba(52, 73, 94, 0.15)",
};

// Quadrant groups (quadrant names, summary tiles, roadmap): the page's own greens.
export const QUADRANT_COLORS = {
  "Quick wins": "#34495e", // dark green
  "Strategic bets": "#6c8398", // mid green
  "Nice to have": "#a9b8c6", // light green
  "Don't pursue": "#9a9a9a", // grey
  "Data enabler": "#c4cfc6", // sand (roadmap only)
};

// Quadrant background: a slightly deeper shade of the page background.
const QUADRANT_FILL = "#dfe5eb";

// Text colours for the quadrant names: same hues, the light ones a bit darker so they stay readable.
const QUADRANT_TEXT = {
  "Quick wins": "#34495e",
  "Strategic bets": "#6c8398",
  "Nice to have": "#6f7d8a",
  "Don't pursue": "#858585",
};

// Priority score bands (from the weighted score itself).
export const SCORE_BANDS = [
  { name: "Top priority (75+)", min: 75, color: "#34495e" },
  { name: "Next (62–74)", min: 62, color: "#6c8398" },
  { name: "Later (below 62)", min: 0, color: "#a9b8c6" },
];
export const scoreBand = (score) => SCORE_BANDS.find((b) => score >= b.min);

// Quadrant boundaries sit exactly in the middle of each axis,
// so all four quadrants have the same size.
// The ranges leave room around the dots so labels never touch the edges.
export const EFFORT_RANGE = [0.5, 5];
export const VALUE_RANGE = [1.5, 5.5];
export const EFFORT_SPLIT = (EFFORT_RANGE[0] + EFFORT_RANGE[1]) / 2; // 2.75
export const VALUE_SPLIT = (VALUE_RANGE[0] + VALUE_RANGE[1]) / 2; // 3.5

const axis = { stroke: COLORS.grid, tickLine: false };
const tick = { fill: "#4a4a4a", fontSize: 11 };
const isNarrow = () => typeof window !== "undefined" && window.innerWidth < 600;

function Box({ label, children }) {
  return (
    <div className="aif-tooltip">
      {label && <p className="aif-tooltip-title">{label}</p>}
      {children}
    </div>
  );
}

/* ---Value vs effort quadrant */
export function QuadrantChart({ data }) {
  const [x0, x1] = EFFORT_RANGE;
  const [y0, y1] = VALUE_RANGE;
  const quadLabel = (value, position) => ({
    value,
    position,
    fill: QUADRANT_TEXT[value],
    fontSize: 13,
    fontWeight: 700,
  });

  return (
    <div className="aif-quadrant">
      <div className="aif-axis-y" style={{ height: 380 }}>
        <span>Business value →</span>
      </div>
      <div className="aif-quadrant-plot">
        <RevealChart height={380}>
<ResponsiveContainer width="100%" height={380}>
          <ScatterChart margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <ReferenceArea x1={x0} x2={EFFORT_SPLIT} y1={VALUE_SPLIT} y2={y1} fill={QUADRANT_FILL} fillOpacity={0.9} stroke="#ebeef2" strokeWidth={3} label={quadLabel("Quick wins", "insideBottomLeft")} />
            <ReferenceArea x1={EFFORT_SPLIT} x2={x1} y1={VALUE_SPLIT} y2={y1} fill={QUADRANT_FILL} fillOpacity={0.9} stroke="#ebeef2" strokeWidth={3} label={quadLabel("Strategic bets", "insideBottomRight")} />
            <ReferenceArea x1={x0} x2={EFFORT_SPLIT} y1={y0} y2={VALUE_SPLIT} fill={QUADRANT_FILL} fillOpacity={0.9} stroke="#ebeef2" strokeWidth={3} label={quadLabel("Nice to have", "insideBottomLeft")} />
            <ReferenceArea x1={EFFORT_SPLIT} x2={x1} y1={y0} y2={VALUE_SPLIT} fill={QUADRANT_FILL} fillOpacity={0.9} stroke="#ebeef2" strokeWidth={3} label={quadLabel("Don't pursue", "insideBottomRight")} />
            <XAxis type="number" dataKey="effort" domain={EFFORT_RANGE} stroke="none" tick={false} height={4} />
            <YAxis type="number" dataKey="valuePlot" domain={VALUE_RANGE} stroke="none" tick={false} width={4} />
            <ZAxis range={[150, 150]} />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <Box label={`#${d.rank} ${d.name}`}>
                    <p>
                      {d.quadrant} · score <b>{d.score}</b> ({scoreBand(d.score).name})
                    </p>
                    <p>
                      Business value: <b>{d.value}</b>
                    </p>
                    <p>
                      Effort to deliver: <b>{d.effortRaw}</b> (feasibility{" "}
                      {d.feasibility}, data readiness {d.dataReadiness})
                    </p>
                  </Box>
                );
              }}
            />
            <Scatter animationDuration={900} animationEasing="ease-out" data={data} fillOpacity={0.9}>
              {data.map((d) => (
                <Cell key={d.id} fill={scoreBand(d.score).color} />
              ))}
              <LabelList
                dataKey="rank"
                position="top"
                offset={9}
                formatter={(v) => `#${v}`}
                fill="#1a1a1a"
                fontSize={11}
                fontWeight={600}
              />
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
</RevealChart>
        <div className="aif-axis-x">Effort to deliver →</div>
      </div>
    </div>
  );
}

/* Category labels for the horizontal bar charts: right-aligned next to the bars,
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

const makeLeftTick = (width) =>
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

/* ---Ranking of use cases by priority score */
export function RankingChart({ data }) {
  const width = isNarrow() ? 130 : 200;
  const rows = data.map((d) => ({ ...d, label: `#${d.rank} ${d.name}` }));
  return (
    <RevealChart height={rows.length * 34 + 40}>
<ResponsiveContainer width="100%" height={rows.length * 34 + 40}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 34, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={COLORS.grid} />
        <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} {...axis} tick={tick} />
        <YAxis type="category" dataKey="label" width={width} {...axis} tick={makeLeftTick(width)} />
        <Tooltip
          cursor={{ fill: "rgba(52, 73, 94, 0.06)" }}
          content={({ active, payload }) =>
            active && payload?.length ? (
              <Box label={payload[0].payload.label}>
                <p>
                  Score <b>{payload[0].payload.score}</b> ·{" "}
                  {scoreBand(payload[0].payload.score).name}
                </p>
              </Box>
            ) : null
          }
        />
        <Bar animationDuration={900} animationEasing="ease-out" dataKey="score" barSize={16} label={{ position: "right", fill: "#4a4a4a", fontSize: 11 }}>
          {rows.map((d) => (
            <Cell key={d.id} fill={scoreBand(d.score).color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
</RevealChart>
  );
}

/* ---Timeline (roadmap in months, execution plan in weeks) */
export function TimelineChart({ data, max, ticks, tickFormatter, unitLabel, yAxisWidth = 190 }) {
  const labelWidth = isNarrow() ? Math.min(120, yAxisWidth) : yAxisWidth;
  const rows = data.map((d) => ({ ...d, offset: d.start }));
  return (
    <RevealChart height={rows.length * 34 + 50}>
<ResponsiveContainer width="100%" height={rows.length * 34 + 50}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={COLORS.grid} />
        <XAxis type="number" domain={[0, max]} ticks={ticks} tickFormatter={tickFormatter} {...axis} tick={tick} />
        <YAxis type="category" dataKey="name" width={labelWidth} {...axis} tick={makeLeftTick(labelWidth)} />
        <Tooltip
          cursor={{ fill: "rgba(52, 73, 94, 0.06)" }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload;
            return (
              <Box label={d.name}>
                <p>
                  {unitLabel} {d.start + 1}–{d.start + d.duration}
                  {d.group ? ` · ${d.group}` : ""}
                </p>
                {d.note && <p>{d.note}</p>}
              </Box>
            );
          }}
        />
        <Bar animationDuration={900} animationEasing="ease-out" dataKey="offset" stackId="a" fill="transparent" />
        <Bar animationDuration={900} animationEasing="ease-out" dataKey="duration" stackId="a" barSize={16} radius={3}>
          {rows.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
</RevealChart>
  );
}
