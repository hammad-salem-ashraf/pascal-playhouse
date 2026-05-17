import { useMemo, useState } from "react";
import {
  pascalTriangle,
  pascalRow,
  nCrMultiplicative,
  approxScientific,
  formatBigInt,
} from "@/lib/pascal";

/**
 * Project page — explicit mapping to the MA80443 assignment rubric.
 * Task 1: Generate Pascal's Triangle up to n
 * Task 2: Extract C(n, r) from the triangle
 * Task 3: Optimize (no recomputation, single row, symmetry)
 * Task 4: Test large values — 50C25, 100C50, 1000Cr
 */
export default function Project() {
  // Task 1 + 2 state
  const [rows, setRows] = useState(10);
  const [qN, setQN] = useState(8);
  const [qR, setQR] = useState(3);

  const triangle = useMemo(() => pascalTriangle(Math.min(rows, 20)), [rows]);

  const extracted = useMemo(() => {
    if (qR < 0 || qR > qN) return null;
    // Task 2: extract from a freshly built row (O(n) memory)
    const row = pascalRow(qN);
    return row[qR];
  }, [qN, qR]);

  // Task 3 — symmetry demo
  const [symN, setSymN] = useState(1000);
  const [symR, setSymR] = useState(3);
  const symmetryDemo = useMemo(() => {
    const t0 = performance.now();
    const naiveR = symR;
    const v1 = nCrMultiplicative(symN, naiveR);
    const t1 = performance.now();
    const optR = Math.min(symR, symN - symR);
    const v2 = nCrMultiplicative(symN, optR);
    const t2 = performance.now();
    return {
      v1,
      v2,
      equal: v1 === v2,
      tNaive: t1 - t0,
      tSym: t2 - t1,
      naiveR,
      optR,
    };
  }, [symN, symR]);

  // Task 4 — large-value test suite
  const largeTests = useMemo(() => {
    const cases: { label: string; n: number; r: number }[] = [
      { label: "C(50, 25)", n: 50, r: 25 },
      { label: "C(100, 50)", n: 100, r: 50 },
      { label: "C(1000, 100)", n: 1000, r: 100 },
      { label: "C(1000, 500)", n: 1000, r: 500 },
      { label: "C(1000, 999)", n: 1000, r: 999 },
    ];
    return cases.map((c) => {
      const t0 = performance.now();
      const v = nCrMultiplicative(c.n, c.r);
      const ms = performance.now() - t0;
      const s = v.toString();
      return { ...c, ms, digits: s.length, sci: approxScientific(v), preview: formatBigInt(v, 60) };
    });
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-6 py-12 space-y-14">
      <header>
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          MA80443 · Project 1
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Pascal's Triangle for Large Binomial Coefficients
        </h1>
        <p className="text-zinc-600 mt-3 max-w-3xl">
          A live walk-through of the four assignment tasks: build the triangle, extract
          C(n, r), optimize the program, and validate on large inputs such as
          (a + b)<sup>1000</sup>.
        </p>
      </header>

      {/* TASK 1 */}
      <article>
        <h2 className="font-serif italic text-2xl mb-1">
          Task 1 — Generate Pascal's Triangle
        </h2>
        <p className="text-sm text-zinc-500 mb-4">
          Stored as a list of lists (BigInt[][]) using the recurrence
          C(n, r) = C(n−1, r−1) + C(n−1, r).
        </p>
        <div className="flex items-center gap-3 mb-4">
          <label className="text-xs uppercase tracking-wide text-zinc-500">Rows</label>
          <input
            type="range"
            min={3}
            max={20}
            value={rows}
            onChange={(e) => setRows(parseInt(e.target.value))}
            className="w-64"
          />
          <span className="font-mono text-sm">{rows}</span>
        </div>
        <div className="bg-white ring-1 ring-black/5 rounded-xl p-6 overflow-x-auto">
          <div className="flex flex-col items-center gap-1 font-mono text-xs">
            {triangle.map((row, i) => (
              <div key={i} className="flex gap-2">
                {row.map((v, j) => (
                  <span
                    key={j}
                    className="px-2 py-1 rounded bg-emerald-50 text-emerald-900 min-w-[2rem] text-center"
                  >
                    {v.toString()}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </article>

      {/* TASK 2 */}
      <article>
        <h2 className="font-serif italic text-2xl mb-1">
          Task 2 — Extract Binomial Coefficients
        </h2>
        <p className="text-sm text-zinc-500 mb-4">
          Enter n and r; the program returns the corresponding entry of Pascal's triangle.
        </p>
        <div className="flex flex-wrap gap-4 items-end mb-4">
          <div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500 mb-1">n</label>
            <input
              type="number"
              value={qN}
              min={0}
              onChange={(e) => setQN(parseInt(e.target.value || "0"))}
              className="bg-white border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm w-28"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500 mb-1">r</label>
            <input
              type="number"
              value={qR}
              min={0}
              onChange={(e) => setQR(parseInt(e.target.value || "0"))}
              className="bg-white border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm w-28"
            />
          </div>
        </div>
        <div className="bg-white ring-1 ring-black/5 rounded-xl p-6">
          {extracted !== null ? (
            <>
              <p className="font-mono text-sm text-zinc-500">
                C({qN}, {qR}) =
              </p>
              <p className="font-mono text-2xl text-emerald-800 break-all mt-1">
                {extracted.toString()}
              </p>
            </>
          ) : (
            <p className="text-sm text-red-600">Require 0 ≤ r ≤ n.</p>
          )}
        </div>
      </article>

      {/* TASK 3 */}
      <article>
        <h2 className="font-serif italic text-2xl mb-1">Task 3 — Optimize</h2>
        <ul className="text-sm text-zinc-600 space-y-1 mb-4 list-disc pl-5">
          <li>
            <strong>No recomputation:</strong> the multiplicative method builds the result
            in a single O(min(r, n−r)) pass; memoization (see Benchmarks page) caches
            subproblems for the recursive variant.
          </li>
          <li>
            <strong>Single row:</strong> Task 2 above uses <code>pascalRow(n)</code>,
            allocating only n+1 BigInts instead of the full triangle.
          </li>
          <li>
            <strong>Symmetry C(n, r) = C(n, n−r):</strong> we always iterate over the
            smaller side. Below: same value, fewer multiplications.
          </li>
        </ul>
        <div className="flex flex-wrap gap-4 items-end mb-4">
          <div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500 mb-1">n</label>
            <input
              type="number"
              value={symN}
              onChange={(e) => setSymN(parseInt(e.target.value || "0"))}
              className="bg-white border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm w-28"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wide text-zinc-500 mb-1">r</label>
            <input
              type="number"
              value={symR}
              onChange={(e) => setSymR(parseInt(e.target.value || "0"))}
              className="bg-white border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm w-28"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white ring-1 ring-black/5 rounded-xl p-5">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono">
              Without symmetry
            </p>
            <p className="font-mono text-sm mt-1">iterations: {symmetryDemo.naiveR}</p>
            <p className="font-mono text-sm">runtime: {symmetryDemo.tNaive.toFixed(3)} ms</p>
          </div>
          <div className="bg-emerald-50 ring-1 ring-emerald-200 rounded-xl p-5">
            <p className="text-[10px] uppercase tracking-widest text-emerald-700 font-mono">
              With symmetry
            </p>
            <p className="font-mono text-sm mt-1 text-emerald-900">
              iterations: {symmetryDemo.optR}
            </p>
            <p className="font-mono text-sm text-emerald-900">
              runtime: {symmetryDemo.tSym.toFixed(3)} ms
            </p>
            <p className="font-mono text-xs text-emerald-700 mt-2">
              equal: {symmetryDemo.equal ? "✓ identical result" : "✗"}
            </p>
          </div>
        </div>
      </article>

      {/* TASK 4 */}
      <article>
        <h2 className="font-serif italic text-2xl mb-1">Task 4 — Test Large Values</h2>
        <p className="text-sm text-zinc-500 mb-4">
          Required cases from the brief, computed live with BigInt precision.
        </p>
        <div className="bg-white ring-1 ring-black/5 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-100/80 border-b border-zinc-200">
              <tr>
                <th className="px-5 py-3 font-semibold">Case</th>
                <th className="px-5 py-3 font-semibold text-right">Digits</th>
                <th className="px-5 py-3 font-semibold text-right">Runtime</th>
                <th className="px-5 py-3 font-semibold">≈</th>
                <th className="px-5 py-3 font-semibold">Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {largeTests.map((t) => (
                <tr key={t.label}>
                  <td className="px-5 py-3 font-mono">{t.label}</td>
                  <td className="px-5 py-3 font-mono text-right">{t.digits}</td>
                  <td className="px-5 py-3 font-mono text-right">{t.ms.toFixed(3)} ms</td>
                  <td className="px-5 py-3 font-mono text-emerald-800">{t.sci}</td>
                  <td className="px-5 py-3 font-mono text-xs text-zinc-600 truncate max-w-[340px]">
                    {t.preview}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-zinc-500 mt-3">
          All five cases finish in sub-millisecond to single-digit-millisecond time on the
          client. The full 1001-coefficient expansion of (a + b)<sup>1000</sup> is
          available via the Calculator page using the same engine.
        </p>
      </article>
    </section>
  );
}
