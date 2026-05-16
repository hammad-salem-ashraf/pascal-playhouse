// Pure math utilities using BigInt for arbitrary precision

export function pascalRow(n: number): bigint[] {
  const row: bigint[] = [1n];
  for (let k = 1; k <= n; k++) {
    row.push((row[k - 1] * BigInt(n - k + 1)) / BigInt(k));
  }
  return row;
}

export function pascalTriangle(rows: number): bigint[][] {
  const t: bigint[][] = [];
  for (let i = 0; i < rows; i++) t.push(pascalRow(i));
  return t;
}

// Optimized multiplicative method — O(min(r, n-r)) with BigInt
export function nCrMultiplicative(n: number, r: number): bigint {
  if (r < 0 || r > n) return 0n;
  if (r > n - r) r = n - r;
  let result = 1n;
  for (let i = 0; i < r; i++) {
    result = (result * BigInt(n - i)) / BigInt(i + 1);
  }
  return result;
}

// Factorial method — precision concerns at large n if using Number, fine with BigInt
export function factorial(n: number): bigint {
  let f = 1n;
  for (let i = 2; i <= n; i++) f *= BigInt(i);
  return f;
}
export function nCrFactorial(n: number, r: number): bigint {
  if (r < 0 || r > n) return 0n;
  return factorial(n) / (factorial(r) * factorial(n - r));
}

// Dynamic programming row-only — O(n*r) time, O(r) space
export function nCrDP(n: number, r: number): bigint {
  if (r < 0 || r > n) return 0n;
  if (r > n - r) r = n - r;
  const dp: bigint[] = new Array(r + 1).fill(0n);
  dp[0] = 1n;
  for (let i = 1; i <= n; i++) {
    for (let j = Math.min(i, r); j > 0; j--) {
      dp[j] = dp[j] + dp[j - 1];
    }
  }
  return dp[r];
}

// Memoized recursive — for visualization of recursion overhead
export function nCrMemo(n: number, r: number, memo = new Map<string, bigint>()): bigint {
  if (r < 0 || r > n) return 0n;
  if (r === 0 || r === n) return 1n;
  const key = `${n},${r}`;
  const hit = memo.get(key);
  if (hit !== undefined) return hit;
  const v = nCrMemo(n - 1, r - 1, memo) + nCrMemo(n - 1, r, memo);
  memo.set(key, v);
  return v;
}

// Naive recursive — exponential blowup; cap n
export function nCrRecursive(n: number, r: number): bigint {
  if (r < 0 || r > n) return 0n;
  if (r === 0 || r === n) return 1n;
  return nCrRecursive(n - 1, r - 1) + nCrRecursive(n - 1, r);
}

export function formatBigInt(b: bigint, digitsToShow = 40): string {
  const s = b.toString();
  if (s.length <= digitsToShow) return s;
  return `${s.slice(0, digitsToShow)}… (${s.length} digits)`;
}

export function approxScientific(b: bigint): string {
  const s = b.toString();
  if (s.length <= 6) return s;
  const lead = s.slice(0, 1);
  const rest = s.slice(1, 4);
  return `${lead}.${rest} × 10^${s.length - 1}`;
}

export type AlgoKey = "recursive" | "memo" | "dp" | "factorial" | "multiplicative";

export interface BenchResult {
  key: AlgoKey;
  label: string;
  complexity: string;
  ms: number | null; // null = skipped/unsafe
  value: bigint | null;
  note?: string;
}

export function benchmark(n: number, r: number): BenchResult[] {
  const results: BenchResult[] = [];

  // Naive recursive: only safe for tiny n
  if (n <= 22) {
    const t0 = performance.now();
    const v = nCrRecursive(n, r);
    results.push({ key: "recursive", label: "Naive Recursive", complexity: "O(2ⁿ)", ms: performance.now() - t0, value: v });
  } else {
    results.push({ key: "recursive", label: "Naive Recursive", complexity: "O(2ⁿ)", ms: null, value: null, note: "Skipped (n > 22, exponential blowup)" });
  }

  // Memoized
  {
    const t0 = performance.now();
    const v = nCrMemo(n, r);
    results.push({ key: "memo", label: "Memoized Recursive", complexity: "O(n·r)", ms: performance.now() - t0, value: v });
  }

  // DP
  {
    const t0 = performance.now();
    const v = nCrDP(n, r);
    results.push({ key: "dp", label: "Dynamic Programming", complexity: "O(n·r)", ms: performance.now() - t0, value: v });
  }

  // Factorial
  if (n <= 5000) {
    const t0 = performance.now();
    const v = nCrFactorial(n, r);
    results.push({ key: "factorial", label: "Factorial Identity", complexity: "O(n)", ms: performance.now() - t0, value: v });
  } else {
    results.push({ key: "factorial", label: "Factorial Identity", complexity: "O(n)", ms: null, value: null, note: "Skipped (n > 5000)" });
  }

  // Multiplicative optimal
  {
    const t0 = performance.now();
    const v = nCrMultiplicative(n, r);
    results.push({ key: "multiplicative", label: "Multiplicative (optimal)", complexity: "O(min(r, n-r))", ms: performance.now() - t0, value: v });
  }

  return results;
}
