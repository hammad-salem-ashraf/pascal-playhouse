import { useState } from "react";
import { nCrMultiplicative, approxScientific, formatBigInt } from "@/lib/pascal";
import { useAuth } from "@/auth/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

export default function Calculator() {
  const { user } = useAuth();
  const [n, setN] = useState(50);
  const [r, setR] = useState(25);
  const [result, setResult] = useState<bigint | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const compute = () => {
    setError(null);
    setSaveState("idle");
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) {
      setError("n and r must be non-negative integers");
      return;
    }
    if (r > n) {
      setError("r must be ≤ n");
      return;
    }
    if (n > 100000) {
      setError("n capped at 100000 for browser safety");
      return;
    }
    const t0 = performance.now();
    const v = nCrMultiplicative(n, r);
    setElapsed(performance.now() - t0);
    setResult(v);
  };

  const save = async () => {
    if (!user || result === null) return;
    setSaveState("saving");
    const s = result.toString();
    const { error } = await supabase.from("calculations").insert({
      user_id: user.id,
      n,
      r,
      result_preview: s.length > 200 ? s.slice(0, 200) + "…" : s,
      digits: s.length,
      runtime_ms: elapsed,
    });
    setSaveState(error ? "error" : "saved");
  };

  const presets: [number, number][] = [
    [50, 25],
    [100, 50],
    [500, 250],
    [1000, 500],
    [5000, 2500],
  ];

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-8">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Binomial Calculator
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Compute C(n, r) with arbitrary precision
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white ring-1 ring-black/5 rounded-xl p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wide">n</label>
            <input
              type="number"
              value={n}
              min={0}
              onChange={(e) => setN(parseInt(e.target.value || "0"))}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wide">r</label>
            <input
              type="number"
              value={r}
              min={0}
              onChange={(e) => setR(parseInt(e.target.value || "0"))}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-md px-3 py-2 font-mono text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button
            onClick={compute}
            className="w-full bg-zinc-900 text-white py-2 rounded-md text-sm font-medium hover:bg-zinc-800 transition-colors"
          >
            Calculate
          </button>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono mb-2">Presets</p>
            <div className="flex flex-wrap gap-2">
              {presets.map(([pn, pr]) => (
                <button
                  key={`${pn}-${pr}`}
                  onClick={() => { setN(pn); setR(pr); }}
                  className="px-2 py-1 text-xs font-mono bg-zinc-100 rounded hover:bg-zinc-200"
                >
                  {pn}C{pr}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white ring-1 ring-black/5 rounded-xl p-6">
            <div className="flex items-start justify-between mb-3">
              <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono">Result</p>
              {result !== null && !error && (
                user ? (
                  <button
                    onClick={save}
                    disabled={saveState === "saving" || saveState === "saved"}
                    className="text-xs font-medium px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                  >
                    {saveState === "saved" ? "Saved ✓" : saveState === "saving" ? "Saving…" : "Save"}
                  </button>
                ) : (
                  <Link to="/auth" className="text-xs text-emerald-700 hover:underline">
                    Sign in to save
                  </Link>
                )
              )}
            </div>
            {error && <p className="font-mono text-sm text-red-600 mb-2">{error}</p>}
            {result !== null && !error && (
              <>
                <p className="font-mono text-2xl text-emerald-800">{approxScientific(result)}</p>
                <p className="font-mono text-sm text-zinc-700 mt-3 break-all leading-relaxed">
                  {formatBigInt(result, 200)}
                </p>
                <div className="flex flex-wrap gap-6 mt-4 text-xs font-mono text-zinc-500">
                  <span>digits: {result.toString().length}</span>
                  <span>runtime: {elapsed?.toFixed(3)} ms</span>
                  <span>method: multiplicative</span>
                </div>
              </>
            )}
            {result === null && !error && (
              <p className="text-sm text-zinc-500">Enter values and press Calculate.</p>
            )}
          </div>

          <div className="bg-zinc-100/60 rounded-xl p-6 space-y-3">
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono">
              Step-by-step formula
            </p>
            <p className="font-mono text-sm leading-relaxed">
              C({n}, {r}) ={" "}
              <span className="text-emerald-800">
                ∏ (n − i + 1) / i for i = 1..{Math.min(r, n - r)}
              </span>
            </p>
            <p className="text-xs text-zinc-500">
              Symmetry: C(n, r) = C(n, n−r). We pick the smaller side to minimise iterations.
              BigInt division stays exact because the intermediate product is always divisible by i!.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
