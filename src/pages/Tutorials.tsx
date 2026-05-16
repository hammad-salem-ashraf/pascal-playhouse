export default function Tutorials() {
  return (
    <section className="max-w-3xl mx-auto px-6 py-16 space-y-12">
      <header>
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Theory
        </span>
        <h1 className="text-4xl font-medium tracking-tight mt-2">
          A short tour of Pascal's Triangle
        </h1>
      </header>

      <article className="prose prose-zinc max-w-none space-y-6 text-zinc-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-medium text-zinc-900">What it is</h2>
          <p>
            Pascal's Triangle is a triangular arrangement of integers where each entry
            is the sum of the two entries directly above it. Row n (counting from 0)
            contains the binomial coefficients{" "}
            <span className="font-mono">C(n,0), C(n,1), …, C(n,n)</span>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium text-zinc-900">The recurrence</h2>
          <p>
            The triangle is defined by{" "}
            <span className="font-mono">C(n, r) = C(n−1, r−1) + C(n−1, r)</span>, with
            base cases <span className="font-mono">C(n, 0) = C(n, n) = 1</span>. This
            recurrence directly suggests a row-by-row dynamic programming algorithm
            that runs in <span className="font-mono">O(n·r)</span>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium text-zinc-900">The multiplicative identity</h2>
          <p>
            For large inputs the optimal formula is{" "}
            <span className="font-mono">
              C(n, r) = ∏ (n − i + 1) / i, for i = 1..r
            </span>. Combined with the symmetry{" "}
            <span className="font-mono">C(n, r) = C(n, n − r)</span> we can always
            iterate over the smaller side — <span className="font-mono">O(min(r, n−r))</span>{" "}
            multiplications.
          </p>
          <p>
            Crucially, each partial product is divisible by the next denominator, so
            BigInt division stays exact. No factorials needed, no precision loss.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-medium text-zinc-900">Connections</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Probability.</strong> Row n is the unnormalized binomial
              distribution for n fair coin flips. Divide by 2ⁿ to get probabilities.
            </li>
            <li>
              <strong>Fractals.</strong> Coloring odd entries reveals the Sierpinski
              gasket — try it in the Visual Lab.
            </li>
            <li>
              <strong>The Central Limit Theorem.</strong> As n grows, row n converges
              to a Gaussian after appropriate scaling.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-medium text-zinc-900">Try it</h2>
          <p>
            Open the <a className="text-emerald-700 underline" href="/triangle">Triangle Generator</a> and toggle
            the "Mod 2" coloring at 64+ rows. The Sierpinski pattern emerges
            immediately. Then visit the{" "}
            <a className="text-emerald-700 underline" href="/calculator">Calculator</a>{" "}
            and compute <span className="font-mono">C(1000, 500)</span> — a 300-digit
            integer, exact, in under a millisecond.
          </p>
        </section>
      </article>
    </section>
  );
}
