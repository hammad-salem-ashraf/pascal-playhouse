import { useMemo, useState } from "react";
import { pascalRow, pascalTriangle } from "@/lib/pascal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

function SierpinskiCanvas({ rows }: { rows: number }) {
  const triangle = useMemo(() => pascalTriangle(rows), [rows]);
  const cellSize = Math.max(2, Math.floor(560 / rows));
  const width = rows * cellSize;
  const height = rows * cellSize;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" className="block">
      {triangle.map((row, i) => {
        const xOffset = (width - row.length * cellSize) / 2;
        return row.map((v, j) => (
          <rect
            key={`${i}-${j}`}
            x={xOffset + j * cellSize}
            y={i * cellSize}
            width={cellSize}
            height={cellSize}
            fill={v % 2n === 1n ? "#065f46" : "#fafaf9"}
          />
        ));
      })}
    </svg>
  );
}

export default function Visualizer() {
  const [sierpinskiRows, setSierpinskiRows] = useState(64);
  const [distRow, setDistRow] = useState(20);

  const distData = useMemo(() => {
    const row = pascalRow(distRow);
    return row.map((v, k) => ({ k, value: Number(v) }));
  }, [distRow]);

  return (
    <section className="max-w-7xl mx-auto px-6 py-12 space-y-16">
      <header>
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Visual Lab
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Patterns in the triangle
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-xl font-medium tracking-tight">Sierpinski fractal</h2>
              <p className="text-sm text-zinc-500 mt-1 max-w-prose">
                Coloring cells where C(n,k) is odd reveals the discrete Sierpinski
                gasket — a fractal hidden in arithmetic.
              </p>
            </div>
          </div>
          <div className="bg-white ring-1 ring-black/5 rounded-xl p-4">
            <SierpinskiCanvas rows={sierpinskiRows} />
          </div>
          <div className="flex items-center gap-4">
            <label className="text-xs uppercase tracking-wide text-zinc-500 font-medium">
              Rows: {sierpinskiRows}
            </label>
            <input
              type="range"
              min={8}
              max={256}
              step={4}
              value={sierpinskiRows}
              onChange={(e) => setSierpinskiRows(parseInt(e.target.value))}
              className="flex-1 accent-emerald-600"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-xl font-medium tracking-tight">Binomial distribution</h2>
              <p className="text-sm text-zinc-500 mt-1 max-w-prose">
                Row n is the symmetric coefficient distribution. As n grows it
                converges to a Gaussian — the Central Limit Theorem at work.
              </p>
            </div>
          </div>
          <div className="bg-white ring-1 ring-black/5 rounded-xl p-4 h-[420px]">
            <ResponsiveContainer>
              <BarChart data={distData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="k" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(v: number) => v.toLocaleString()}
                  labelFormatter={(l) => `k = ${l}`}
                />
                <Bar dataKey="value" fill="#059669" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4">
            <label className="text-xs uppercase tracking-wide text-zinc-500 font-medium">
              Row n: {distRow}
            </label>
            <input
              type="range"
              min={2}
              max={40}
              value={distRow}
              onChange={(e) => setDistRow(parseInt(e.target.value))}
              className="flex-1 accent-emerald-600"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
