import { useMemo, useState } from "react";
import { nCrMultiplicative, approxScientific } from "@/lib/pascal";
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
  const [copied, setCopied] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const compute = () => {
    setError(null);
    setSaveState("idle");
    setShowFull(false);
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) {
      setError("n and r must be non-negative integers");
      return;
    }
    if (r > n) {
      setError("r must be ≤ n");
      return;
    }
    if (n > 100000) {
      setError("n is capped at 100,000 for browser safety");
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

  const copyResult = async () => {
    if (result === null) return;
    await navigator.clipboard.writeText(result.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const presets: Array<{ n: number; r: number; label: string }> = [
    { n: 10, r: 5, label: "Classic" },
    { n: 52, r: 5, label: "Poker hand" },
    { n: 100, r: 50, label: "Central" },
    { n: 1000, r: 500, label: "Large" },
    { n: 5000, r: 2500, label: "Stress" },
  ];

  const resultStr = useMemo(() => (result === null ? "" : result.toString()), [result]);
  const iterations = Math.min(r, n - r);

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-10">
        <div className="flex items-center gap-2 mb-3">
          <div className="h-px w-8 bg-emerald-700" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-700">
            §02 · Binomial Calculator
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-serif tracking-tight text-zinc-900">
          Compute <span className="italic">C(n, r)</span>
        </h1>
        <p className="mt-3 text-zinc-600 max-w-2xl leading-relaxed">
          Arbitrary-precision binomial coefficients via the multiplicative identity.
          Handles values up to <span className="font-mono text-zinc-900">n = 100,000</span> with
          exact BigInt arithmetic — no rounding, no overflow.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input panel */}
        <div className="lg:col-span-4">
          <div className="bg-white ring-1 ring-zinc-200 rounded-2xl p-6 shadow-sm sticky top-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-mono mb-5">
              Parameters
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label className="text-xs font-medium text-zinc-700">
                    n <span className="text-zinc-400 font-normal">— total items</span>
                  </label>
                  <span className="font-mono text-[10px] text-zinc-400">integer ≥ 0</span>
                </div>
                <input
                  type="number"
                  value={n}
                  min={0}
                  onChange={(e) => setN(parseInt(e.target.value || "0"))}
                  onKeyDown={(e) => e.key === "Enter" && compute()}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2.5 font-mono text-base focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 outline-none transition"
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label className="text-xs font-medium text-zinc-700">
                    r <span className="text-zinc-400 font-normal">— chosen</span>
                  </label>
                  <span className="font-mono text-[10px] text-zinc-400">0 ≤ r ≤ n</span>
                </div>
                <input
                  type="number"
                  value={r}
                  min={0}
                  onChange={(e) => setR(parseInt(e.target.value || "0"))}
                  onKeyDown={(e) => e.key === "Enter" && compute()}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2.5 font-mono text-base focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 outline-none transition"
                />
              </div>

              <button
                onClick={compute}
                className="w-full bg-zinc-900 text-white py-3 rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors flex items-center justify-center gap-2 group"
              >
                Calculate
                <span className="opacity-60 group-hover:translate-x-0.5 transition-transform">→</span>
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-zinc-100">
              <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-mono mb-3">
                Presets
              </p>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((p) => (
                  <button
                    key={`${p.n}-${p.r}`}
                    onClick={() => { setN(p.n); setR(p.r); }}
                    className="text-left px-3 py-2 rounded-lg bg-zinc-50 hover:bg-emerald-50 ring-1 ring-zinc-100 hover:ring-emerald-200 transition"
                  >
                    <div className="font-mono text-xs text-zinc-900">C({p.n},{p.r})</div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">{p.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Result panel */}
        <div className="lg:col-span-8 space-y-5">
          {/* Hero result card */}
          <div className="relative bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950 text-white rounded-2xl p-8 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400/80 font-mono mb-1">
                    Result
                  </p>
                  <p className="font-mono text-sm text-zinc-400">
                    C({n}, {r})
                  </p>
                </div>
                {result !== null && !error && (
                  <div className="flex gap-2">
                    <button
                      onClick={copyResult}
                      className="text-[11px] font-medium px-3 py-1.5 rounded-md bg-white/10 text-white hover:bg-white/20 transition"
                    >
                      {copied ? "Copied ✓" : "Copy"}
                    </button>
                    {user ? (
                      <button
                        onClick={save}
                        disabled={saveState === "saving" || saveState === "saved"}
                        className="text-[11px] font-medium px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 transition"
                      >
                        {saveState === "saved" ? "Saved ✓" : saveState === "saving" ? "Saving…" : "Save"}
                      </button>
                    ) : (
                      <Link to="/auth" className="text-[11px] font-medium px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 transition">
                        Sign in to save
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                  <p className="font-mono text-sm text-red-300">{error}</p>
                </div>
              )}

              {result !== null && !error && (
                <>
                  <p className="font-serif text-4xl md:text-5xl text-emerald-300 tracking-tight break-all">
                    {approxScientific(result)}
                  </p>

                  <div className="mt-6 bg-black/30 rounded-lg p-4 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-mono">
                        Exact value
                      </span>
                      {resultStr.length > 200 && (
                        <button
                          onClick={() => setShowFull((s) => !s)}
                          className="text-[10px] text-emerald-400 hover:text-emerald-300 font-mono"
                        >
                          {showFull ? "Show preview" : "Show full"}
                        </button>
                      )}
                    </div>
                    <p className="font-mono text-xs md:text-sm text-zinc-200 break-all leading-relaxed max-h-64 overflow-y-auto">
                      {showFull || resultStr.length <= 200
                        ? resultStr
                        : resultStr.slice(0, 200) + "…"}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/10">
                    <Stat label="Digits" value={resultStr.length.toLocaleString()} />
                    <Stat label="Runtime" value={`${elapsed?.toFixed(3)} ms`} />
                    <Stat label="Iterations" value={iterations.toLocaleString()} />
                  </div>
                </>
              )}

              {result === null && !error && (
                <div className="py-12 text-center">
                  <div className="font-serif text-5xl text-white/20 italic">C(n,r)</div>
                  <p className="text-sm text-zinc-500 mt-4">
                    Enter values and press <span className="text-zinc-300">Calculate</span>.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Formula card */}
          <div className="bg-white ring-1 ring-zinc-200 rounded-2xl p-6">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-mono mb-4">
              Algorithm — Multiplicative identity
            </p>
            <div className="bg-zinc-50 rounded-lg p-5 font-mono text-sm text-zinc-800 leading-loose">
              <div>C({n}, {r}) = <span className="text-emerald-700">∏</span><sub className="text-xs">i=1..{iterations}</sub> (n − i + 1) / i</div>
              <div className="text-zinc-500 text-xs mt-2">
                = (n / 1) · ((n−1) / 2) · ((n−2) / 3) · … · ((n−r+1) / r)
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5 text-xs">
              <Fact title="Symmetry" body="C(n,r) = C(n,n−r). We pick the smaller side." />
              <Fact title="Exact division" body="The running product is always divisible by i!, so BigInt division stays exact." />
              <Fact title="Complexity" body="O(min(r, n−r)) multiplications — no factorial blowup." />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-mono mb-1">{label}</p>
      <p className="font-mono text-sm text-white">{value}</p>
    </div>
  );
}

function Fact({ title, body }: { title: string; body: string }) {
  return (
    <div className="border-l-2 border-emerald-600 pl-3">
      <p className="font-semibold text-zinc-900 mb-1">{title}</p>
      <p className="text-zinc-500 leading-relaxed">{body}</p>
    </div>
  );
}
