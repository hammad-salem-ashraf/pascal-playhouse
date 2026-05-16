import { useState } from "react";
import { benchmark, BenchResult, approxScientific } from "@/lib/pascal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function Benchmarks() {
  const [n, setN] = useState(20);
  const [r, setR] = useState(10);
  const [results, setResults] = useState<BenchResult[]>([]);

  const run = () => {
    if (n < 0 || r < 0 || r > n) return;
    setResults(benchmark(n, r));
  };

  const chartData = results
    .filter((r) => r.ms !== null)
    .map((r) => ({ name: r.label.replace(" (optimal)", ""), ms: Number(r.ms!.toFixed(4)) }));

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-8">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Algorithm Lab
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Benchmark binomial algorithms
        </h1>
        <p className="text-zinc-600 max-w-prose mt-3 text-sm">
          Compare five strategies on the same (n, r). Naive recursion is auto-skipped
          past n = 22 to protect your browser.
        </p>
      </header>

      <div className="flex flex-wrap gap-3 items-end mb-8">
        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1 uppercase tracking-wide">
            n
          </label>
          <input
            type="number"
            value={n}
            min={0}
            max={2000}
            onChange={(e) => setN(parseInt(e.target.value || "0"))}
            className="w-24 bg-white border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1 uppercase tracking-wide">
            r
          </label>
          <input
            type="number"
            value={r}
            min={0}
            onChange={(e) => setR(parseInt(e.target.value || "0"))}
            className="w-24 bg-white border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm"
          />
        </div>
        <button
          onClick={run}
          className="bg-zinc-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-zinc-800"
        >
          Run benchmark
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 overflow-x-auto ring-1 ring-black/5 rounded-xl bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-100/80 border-b border-zinc-200">
              <tr>
                <th className="px-5 py-3 font-semibold">Strategy</th>
                <th className="px-5 py-3 font-semibold">Complexity</th>
                <th className="px-5 py-3 font-semibold text-right">Runtime</th>
                <th className="px-5 py-3 font-semibold">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {results.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-zinc-400">
                    Run a benchmark to populate this table.
                  </td>
                </tr>
              )}
              {results.map((row) => (
                <tr key={row.key} className="hover:bg-zinc-50/50">
                  <td className="px-5 py-3 font-medium">{row.label}</td>
                  <td className="px-5 py-3 font-mono text-xs text-zinc-600">
                    {row.complexity}
                  </td>
                  <td className="px-5 py-3 font-mono text-right">
                    {row.ms === null ? (
                      <span className="text-amber-600">skipped</span>
                    ) : (
                      `${row.ms.toFixed(3)} ms`
                    )}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-zinc-500">
                    {row.value === null ? row.note : approxScientific(row.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-2 ring-1 ring-black/5 rounded-xl bg-white p-4">
          <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono mb-3 px-2">
            Runtime (ms)
          </p>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ left: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="ms" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
