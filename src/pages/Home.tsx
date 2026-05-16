import { Link } from "react-router-dom";

const features = [
  {
    to: "/triangle",
    title: "Triangle Generator",
    body: "Generate and inspect Pascal's Triangle up to row n with color-coded patterns and animated row reveal.",
  },
  {
    to: "/calculator",
    title: "Binomial Calculator",
    body: "Compute nCr for very large n using BigInt and the multiplicative identity — no precision loss.",
  },
  {
    to: "/benchmarks",
    title: "Algorithm Benchmarks",
    body: "Compare recursive, memoized, DP, factorial, and multiplicative methods — runtime and complexity.",
  },
  {
    to: "/visualizer",
    title: "Visual Lab",
    body: "Sierpinski parity heatmap, binomial distribution chart, and combinatorial growth visualization.",
  },
];

export default function Home() {
  return (
    <>
      <section className="max-w-7xl mx-auto px-6 pt-20 md:pt-28 pb-20">
        <div className="max-w-[60ch]">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
            Probability Theory · Computer Science
          </span>
          <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-[1.05] mt-6 mb-8 text-balance">
            The Geometry of{" "}
            <span className="font-serif italic text-emerald-800">Combinatorics</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-600 text-pretty mb-10">
            A precision environment for exploring Pascal's Triangle and binomial
            coefficients. Compute, benchmark, and visualize discrete structures with
            arbitrary precision arithmetic.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/triangle"
              className="bg-zinc-900 text-zinc-50 py-2 px-4 rounded-md text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              Open the Triangle
            </Link>
            <Link
              to="/calculator"
              className="bg-zinc-100 text-zinc-700 py-2 px-4 rounded-md ring-1 ring-black/5 text-sm font-medium hover:bg-zinc-200 transition-colors"
            >
              Compute nCr
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-zinc-100/60 border-y border-zinc-200 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f) => (
              <Link
                key={f.to}
                to={f.to}
                className="group bg-white rounded-xl ring-1 ring-black/5 p-8 hover:ring-zinc-300 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-medium tracking-tight">{f.title}</h2>
                  <span className="text-zinc-300 group-hover:text-emerald-600 transition-colors">
                    →
                  </span>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{f.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
              Identity
            </h3>
            <p className="font-mono text-lg">C(n, r) = n! / [r!(n−r)!]</p>
            <p className="text-sm text-zinc-500 mt-2">
              The closed form. Elegant, but factorial growth eats precision fast.
            </p>
          </div>
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
              Recurrence
            </h3>
            <p className="font-mono text-lg">C(n, r) = C(n−1, r−1) + C(n−1, r)</p>
            <p className="text-sm text-zinc-500 mt-2">
              The triangle's defining relation — and the basis for DP.
            </p>
          </div>
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
              Multiplicative
            </h3>
            <p className="font-mono text-lg">C(n, r) = ∏ (n−i+1)/i, i=1..r</p>
            <p className="text-sm text-zinc-500 mt-2">
              O(min(r, n−r)) with BigInt — the fast path used by this app.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
