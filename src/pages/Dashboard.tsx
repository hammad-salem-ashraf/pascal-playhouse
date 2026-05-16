import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/auth/AuthProvider";

interface Calc {
  id: string;
  n: number;
  r: number;
  result_preview: string;
  digits: number;
  runtime_ms: number | null;
  created_at: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [name, setName] = useState<string>("");
  const [calcs, setCalcs] = useState<Calc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) return;
      const [{ data: profile }, { data: rows }] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
        supabase
          .from("calculations")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      if (cancelled) return;
      setName(profile?.display_name ?? user.email ?? "");
      setCalcs((rows ?? []) as Calc[]);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const remove = async (id: string) => {
    const prev = calcs;
    setCalcs(calcs.filter((c) => c.id !== id));
    const { error } = await supabase.from("calculations").delete().eq("id", id);
    if (error) setCalcs(prev);
  };

  const totalDigits = calcs.reduce((a, c) => a + c.digits, 0);
  const largestN = calcs.reduce((a, c) => Math.max(a, c.n), 0);

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-10">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Dashboard
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Welcome back, <span className="font-serif italic text-emerald-800">{name}</span>
        </h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {[
          { label: "Saved computations", value: calcs.length },
          { label: "Total digits computed", value: totalDigits.toLocaleString() },
          { label: "Largest n", value: largestN || "—" },
        ].map((s) => (
          <div key={s.label} className="bg-white ring-1 ring-black/5 rounded-xl p-6">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono">
              {s.label}
            </p>
            <p className="text-3xl font-medium mt-2">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-end justify-between mb-4">
        <h2 className="text-xl font-medium tracking-tight">Recent calculations</h2>
        <Link
          to="/calculator"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          New calculation →
        </Link>
      </div>

      <div className="bg-white ring-1 ring-black/5 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100/80 border-b border-zinc-200">
            <tr>
              <th className="px-5 py-3 font-semibold">n</th>
              <th className="px-5 py-3 font-semibold">r</th>
              <th className="px-5 py-3 font-semibold">Result</th>
              <th className="px-5 py-3 font-semibold text-right">Digits</th>
              <th className="px-5 py-3 font-semibold text-right">Runtime</th>
              <th className="px-5 py-3 font-semibold">When</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {loading && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-zinc-400">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && calcs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-zinc-400">
                  No saved calculations yet. Compute something and save it.
                </td>
              </tr>
            )}
            {calcs.map((c) => (
              <tr key={c.id} className="hover:bg-zinc-50/50">
                <td className="px-5 py-3 font-mono">{c.n}</td>
                <td className="px-5 py-3 font-mono">{c.r}</td>
                <td className="px-5 py-3 font-mono text-xs text-zinc-600 truncate max-w-[300px]">
                  {c.result_preview}
                </td>
                <td className="px-5 py-3 font-mono text-right">{c.digits}</td>
                <td className="px-5 py-3 font-mono text-right">
                  {c.runtime_ms?.toFixed(3) ?? "—"} ms
                </td>
                <td className="px-5 py-3 text-xs text-zinc-500">
                  {new Date(c.created_at).toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    onClick={() => remove(c.id)}
                    className="text-xs text-zinc-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
