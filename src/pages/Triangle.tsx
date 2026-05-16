import { useMemo, useState } from "react";
import { pascalTriangle } from "@/lib/pascal";

export default function Triangle() {
  const [rows, setRows] = useState(12);
  const [mode, setMode] = useState<"decimal" | "parity" | "mod3">("decimal");

  const triangle = useMemo(() => pascalTriangle(rows + 1), [rows]);

  const cellClass = (v: bigint, isCenter: boolean) => {
    if (mode === "parity") {
      return v % 2n === 1n
        ? "bg-emerald-700 text-white"
        : "bg-white text-zinc-300";
    }
    if (mode === "mod3") {
      const m = Number(v % 3n);
      return m === 0
        ? "bg-white text-zinc-300"
        : m === 1
        ? "bg-emerald-100 text-emerald-800"
        : "bg-emerald-700 text-white";
    }
    return isCenter
      ? "bg-emerald-50 text-emerald-800 font-medium"
      : "bg-white text-zinc-800";
  };

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-8">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Generator
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Pascal's Triangle
        </h1>
      </header>

      <div className="flex flex-col lg:flex-row gap-10">
        <aside className="w-full lg:w-72 space-y-6 shrink-0">
          <div className="bg-white ring-1 ring-black/5 rounded-xl p-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wide">
                Rows (n) — {rows}
              </label>
              <input
                type="range"
                min={1}
                max={60}
                value={rows}
                onChange={(e) => setRows(parseInt(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] font-mono mt-1 text-zinc-400">
                <span>1</span>
                <span>60</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wide">
                Coloring
              </label>
              <div className="flex p-1 bg-zinc-100 rounded-lg ring-1 ring-black/5">
                {(["decimal", "parity", "mod3"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`flex-1 px-2 py-1 text-[11px] font-semibold rounded transition-colors ${
                      mode === m
                        ? "bg-white shadow-sm ring-1 ring-black/5 text-zinc-900"
                        : "text-zinc-500"
                    }`}
                  >
                    {m === "decimal" ? "Value" : m === "parity" ? "Mod 2" : "Mod 3"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-5 bg-emerald-900 text-emerald-50 rounded-xl space-y-1">
            <p className="text-xs font-medium text-emerald-300/80 uppercase tracking-wider">
              Row Sum
            </p>
            <p className="text-2xl font-mono">2^{rows} = {(2n ** BigInt(rows)).toString()}</p>
            <p className="text-[11px] opacity-70 leading-relaxed mt-1">
              The sum of row n always equals 2ⁿ.
            </p>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="bg-white ring-1 ring-black/5 rounded-xl p-6 overflow-x-auto">
            <div className="flex flex-col items-center gap-1 min-w-fit">
              {triangle.map((row, i) => {
                const mid = (row.length - 1) / 2;
                return (
                  <div
                    key={i}
                    className="animate-row flex gap-1"
                    style={{ animationDelay: `${i * 25}ms` }}
                  >
                    {row.map((v, j) => {
                      const s = v.toString();
                      const isCenter = j === mid || j === Math.floor(mid);
                      const size =
                        rows <= 14
                          ? "min-w-[2.25rem] h-9 text-xs px-1.5"
                          : rows <= 30
                          ? "min-w-[1.5rem] h-6 text-[10px] px-1"
                          : "min-w-[0.875rem] h-4 text-[8px] px-0.5";
                      return (
                        <div
                          key={j}
                          title={`C(${i}, ${j}) = ${s}`}
                          className={`border border-zinc-200 rounded font-mono flex items-center justify-center transition-colors ${size} ${cellClass(
                            v,
                            isCenter
                          )}`}
                        >
                          {mode === "decimal" ? (rows <= 30 ? s : "") : ""}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
