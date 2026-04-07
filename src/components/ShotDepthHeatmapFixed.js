"use client";
import React, { useState } from "react";

const rows = 6;
const cols = 6;
const PADDING = 8;

// distribute freq into shot types, with optional bias for serves near the net
const distributeTypes = (freq, rowIndex = -1) => {
  // types except Serve (we'll allocate Serve explicitly)
  const others = ["Forehand", "Backhand", "Volley", "Slice"];
  const result = { Forehand: 0, Backhand: 0, Volley: 0, Slice: 0, Serve: 0 };

  // bias serve fraction by distance to the net (row 3 is net in our generator)
  let serveWeight = 0.05; // default small fraction
  if (rowIndex === 3) serveWeight = 0.6; // cells on the net row are mostly serves (demo)
  else if (rowIndex === 2 || rowIndex === 4) serveWeight = 0.35; // adjacent rows have moderate serve presence

  // ensure at least 0 and at most 1
  serveWeight = Math.max(0, Math.min(1, serveWeight));

  const serveCount = Math.min(freq, Math.round(freq * serveWeight));
  let left = freq - serveCount;
  result.Serve = serveCount;

  // randomly split the remaining shots among other types
  for (let i = 0; i < others.length - 1; i++) {
    const take = left > 0 ? Math.floor(Math.random() * (left + 1)) : 0;
    result[others[i]] = take;
    left -= take;
  }
  result[others[others.length - 1]] = left;
  return result;
};

const generateStructuredDepthData = () => {
  const data = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    let score;
    if (r === 0 || r === 5) score = 4;
    else if (r === 1) score = 3;
    else if (r === 2) score = 2;
    else if (r === 3) score = 0;
    else score = 1;
    for (let c = 0; c < cols; c++) {
      const freq = 1 + Math.floor(Math.random() * 30);
      // pass the row index so distributeTypes can bias serves near the net
      const breakdown = distributeTypes(freq, r);
      // include original row/col so rendering can decide which half to show
      row.push({ score, freq, breakdown, r, c });
    }
    data.push(row);
  }
  return data;
};

const scoreToColor = {
  0: [31, 41, 55],
  1: [59, 130, 246],
  2: [96, 165, 250],
  3: [250, 204, 21],
  4: [16, 185, 129],
};

const getCellColor = (score, percent) => {
  const [r, g, b] = scoreToColor[score] || [209, 213, 219];
  const alpha = Math.max(0.18, 0.2 + 0.8 * (percent / 100));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function ShotDepthHeatmapFixed({ data }) {
  const [clientData] = useState(() => (data && Array.isArray(data) ? data : generateStructuredDepthData()));
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: null });
  if (!clientData) return null;

  const showTooltip = (e, cell) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const content = cell.breakdown
      ? Object.entries(cell.breakdown)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n")
      : "";
    setTooltip({ visible: true, x: rect.right + 8, y: rect.top, content: `${cell.freq} shots\n${content}` });
  };

  const moveTooltip = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip((t) => ({ ...t, x: rect.right + 8, y: rect.top }));
  };

  const hideTooltip = () => setTooltip({ visible: false, x: 0, y: 0, content: null });

  function Tooltip() {
    if (!tooltip.visible) return null;
    return (
      <div
        style={{
          position: "fixed",
          left: tooltip.x,
          top: tooltip.y,
          background: "rgba(17,24,39,0.95)",
          color: "#fff",
          padding: "8px 10px",
          borderRadius: 6,
          fontSize: 12,
          whiteSpace: "pre-line",
          zIndex: 1000,
          pointerEvents: "none",
          boxShadow: "0 6px 18px rgba(2,6,23,0.35)",
        }}
      >
        {tooltip.content}
      </div>
    );
  }

  const mirroredRows = clientData.map((row) => [...row].reverse());
  const total = mirroredRows.flat().reduce((s, c) => s + (c.freq || 0), 0) || 1;
  const percentRows = mirroredRows.map((row) =>
    row.map((cell) => ({ ...cell, percent: Math.round(((cell.freq || 0) / total) * 100) }))
  );

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Shot Depth Heatmap</h2>

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 520,
          padding: PADDING,
          background: "linear-gradient(#bfe9ff, #9fdfff)",
          borderRadius: 10,
          boxSizing: "border-box",
          margin: "0 auto",
        }}
      >
        <div style={{ position: "relative", width: "100%", paddingTop: "140%", borderRadius: 6, overflow: "hidden" }}>
          <Tooltip />

          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "grid",
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
              gap: 2,
            }}
          >
            {percentRows.flat().map((cell, idx) => {
              // cell.r is the original row index (0 = top). Show data only for top half (rows < rows/2).
              const isTopHalf = typeof cell.r === "number" ? cell.r < rows / 2 : true;
              if (isTopHalf) {
                const color = getCellColor(cell.score, cell.percent);
                const textColor = cell.percent > 45 ? "#fff" : "#000";
                return (
                  <div
                    key={idx}
                    onMouseEnter={(e) => showTooltip(e, cell)}
                    onMouseMove={(e) => moveTooltip(e)}
                    onMouseLeave={() => hideTooltip()}
                    style={{
                      background: color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 13,
                      color: textColor,
                      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
                      borderRadius: 2,
                    }}
                  >
                    {cell.percent}%
                  </div>
                );
              }

              // bottom half (including net row): render plain court-blue cell without data or tooltip
              const bottomColor = "rgba(159, 223, 255, 0.85)"; // visually match court background
              return (
                <div
                  key={idx}
                  style={{
                    background: bottomColor,
                    borderRadius: 2,
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.02)",
                  }}
                />
              );
            })}
          </div>

          <div style={{ position: "absolute", left: 8, right: 8, top: 6, height: 2, background: "#fff", opacity: 0.95, borderRadius: 2 }} />
          <div style={{ position: "absolute", left: 8, right: 8, bottom: 6, height: 2, background: "#fff", opacity: 0.95, borderRadius: 2 }} />
          <div style={{ position: "absolute", left: 24, right: 24, top: "25%", height: 2, background: "#fff", opacity: 0.9, transform: "translateY(-1px)" }} />
          <div style={{ position: "absolute", left: 24, right: 24, top: "75%", height: 2, background: "#fff", opacity: 0.9, transform: "translateY(-1px)" }} />
          <div
            style={{
              position: "absolute",
              left: 8,
              right: 8,
              top: "50%",
              height: 8,
              transform: "translateY(-50%)",
              background: "rgba(0,0,0,0.95)",
              borderTop: "1px solid rgba(255,255,255,0.06)",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
              zIndex: 6,
            }}
          />
          <div style={{ position: "absolute", top: "25%", bottom: "25%", left: "50%", width: 2, background: "#fff", opacity: 0.9, transform: "translateX(-50%)" }} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-1">
          <span className="w-4 h-4 bg-[#1f2937] inline-block"></span> Net (0)
        </div>
        <div className="flex items-center gap-1">
          <span className="w-4 h-4 bg-[#3b82f6] inline-block"></span> Volleyed (1)
        </div>
        <div className="flex items-center gap-1">
          <span className="w-4 h-4 bg-[#60a5fa] inline-block"></span> Service Box (2)
        </div>
        <div className="flex items-center gap-1">
          <span className="w-4 h-4 bg-[#facc15] inline-block"></span> Middle (3)
        </div>
        <div className="flex items-center gap-1">
          <span className="w-4 h-4 bg-[#10b981] inline-block"></span> Baseline (4)
        </div>
      </div>
    </div>
  );
}
