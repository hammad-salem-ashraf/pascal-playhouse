import { useMemo, useRef, useState } from "react";
import { pascalTriangle, pascalRow } from "@/lib/pascal";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function Triangle() {
  const [inputValue, setInputValue] = useState("12");
  const [rows, setRows] = useState<number | null>(null);
  const [mode, setMode] = useState<"decimal" | "parity" | "mod3">("decimal");
  const [animate, setAnimate] = useState(true);
  const [show2D, setShow2D] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const triangleRef = useRef<HTMLDivElement>(null);

  const triangle = useMemo(
    () => (rows !== null ? pascalTriangle(rows + 1) : []),
    [rows]
  );

  const handleGenerate = () => {
    const n = parseInt(inputValue, 10);
    if (isNaN(n) || n < 1 || n > 1000) {
      setError("Please enter a number between 1 and 1000.");
      return;
    }
    setError(null);
    setRows(n);
    setAnimKey((k) => k + 1);
  };

  const cellClass = (v: bigint, isCenter: boolean) => {
    if (mode === "parity") {
      return v % 2n === 1n ? "bg-emerald-700 text-white" : "bg-white text-zinc-300";
    }
    if (mode === "mod3") {
      const m = Number(v % 3n);
      return m === 0
        ? "bg-white text-zinc-300"
        : m === 1
        ? "bg-emerald-100 text-emerald-800"
        : "bg-emerald-700 text-white";
    }
    return isCenter ? "bg-emerald-50 text-emerald-800 font-medium" : "bg-white text-zinc-800";
  };

  const triangleAsText = () => {
    if (rows === null) return "";
    const lines: string[] = [];
    const last = pascalRow(rows);
    const width = last[Math.floor(last.length / 2)].toString().length + 1;
    for (let i = 0; i <= rows; i++) {
      const row = pascalTriangle(i + 1)[i];
      const padding = " ".repeat(((rows - i) * width) / 2);
      lines.push(padding + row.map((v) => v.toString().padStart(width, " ")).join(""));
    }
    return lines.join("\n");
  };

  const triangleAs2D = () => {
    if (rows === null) return "";
    const arr = pascalTriangle(rows + 1).map((r) => r.map((v) => v.toString()));
    return "[\n" + arr.map((r) => "  [" + r.join(", ") + "]").join(",\n") + "\n]";
  };

  const exportText = () => {
    const blob = new Blob([triangleAsText()], { type: "text/plain" });
    downloadBlob(blob, `pascal-triangle-${rows}.txt`);
  };

  const exportImage = async () => {
    if (!triangleRef.current) return;
    const canvas = await html2canvas(triangleRef.current, { backgroundColor: "#ffffff", scale: 2 });
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `pascal-triangle-${rows}.png`);
    });
  };

  const exportPDF = async () => {
    if (!triangleRef.current) return;
    const canvas = await html2canvas(triangleRef.current, { backgroundColor: "#ffffff", scale: 2 });
    const img = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? "landscape" : "portrait",
      unit: "px",
      format: [canvas.width, canvas.height],
    });
    pdf.addImage(img, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save(`pascal-triangle-${rows}.pdf`);
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderRows = rows !== null ? Math.min(rows + 1, 60) : 0;
  const truncated = rows !== null && rows + 1 > 60;

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <header className="mb-8">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          Generator
        </span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight mt-2">
          Pascal's Triangle Generator
        </h1>
      </header>

      <div className="bg-white ring-1 ring-black/5 rounded-xl p-6 mb-6">
        <label className="block text-sm font-medium text-zinc-700 mb-2">
          Enter the number of rows (n) for Pascal's Triangle:
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            min={1}
            max={1000}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            className="flex-1 px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
            placeholder="e.g. 10"
          />
          <button
            onClick={handleGenerate}
            className="px-5 py-2 bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800 transition-colors"
          >
            Generate Triangle
          </button>
        </div>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <p className="text-xs text-zinc-500 mt-3">
          💡 Tip: Enter a number between 1 and 1000. Larger values will demonstrate the efficiency of the algorithm!
        </p>
      </div>

      {rows === null ? (
        <div className="bg-white ring-1 ring-black/5 rounded-xl p-16 text-center text-zinc-500">
          Enter a value and click "Generate Triangle" to see Pascal's Triangle
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => { setAnimate((a) => !a); setAnimKey((k) => k + 1); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ring-1 ring-black/10 ${
                animate ? "bg-emerald-700 text-white" : "bg-white text-zinc-700"
              }`}
            >
              {animate ? "✓ " : ""}Animate Generation
            </button>
            <button
              onClick={exportText}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white ring-1 ring-black/10 text-zinc-700 hover:bg-zinc-50"
            >
              Export as Text
            </button>
            <button
              onClick={exportImage}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white ring-1 ring-black/10 text-zinc-700 hover:bg-zinc-50"
            >
              Export as Image
            </button>
            <button
              onClick={exportPDF}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white ring-1 ring-black/10 text-zinc-700 hover:bg-zinc-50"
            >
              Export as PDF
            </button>
            <button
              onClick={() => setShow2D((s) => !s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ring-1 ring-black/10 ${
                show2D ? "bg-emerald-700 text-white" : "bg-white text-zinc-700"
              }`}
            >
              {show2D ? "Hide" : "Show"} 2D Array
            </button>
            <div className="flex p-1 bg-zinc-100 rounded-lg ring-1 ring-black/5 ml-auto">
              {(["decimal", "parity", "mod3"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors ${
                    mode === m ? "bg-white shadow-sm ring-1 ring-black/5 text-zinc-900" : "text-zinc-500"
                  }`}
                >
                  {m === "decimal" ? "Value" : m === "parity" ? "Mod 2" : "Mod 3"}
                </button>
              ))}
            </div>
          </div>

          {truncated && (
            <div className="mb-3 px-4 py-2 bg-amber-50 ring-1 ring-amber-200 rounded-lg text-xs text-amber-800">
              Rendering first 60 rows of {rows + 1} for performance. Use export buttons for the full triangle.
            </div>
          )}

          <div className="bg-white ring-1 ring-black/5 rounded-xl p-6 overflow-x-auto" ref={triangleRef}>
            <div key={animKey} className="flex flex-col items-center gap-1 min-w-fit">
              {triangle.slice(0, renderRows).map((row, i) => {
                const mid = (row.length - 1) / 2;
                return (
                  <div
                    key={i}
                    className={animate ? "animate-row flex gap-1" : "flex gap-1"}
                    style={animate ? { animationDelay: `${i * 25}ms` } : undefined}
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

          {show2D && (
            <div className="mt-6 bg-zinc-900 text-emerald-100 rounded-xl p-5 overflow-auto max-h-96">
              <pre className="text-xs font-mono whitespace-pre">{triangleAs2D()}</pre>
            </div>
          )}

          <div className="mt-4 p-4 bg-emerald-900 text-emerald-50 rounded-xl">
            <p className="text-xs font-medium text-emerald-300/80 uppercase tracking-wider">Row {rows} Sum</p>
            <p className="text-lg font-mono break-all">2^{rows} = {(2n ** BigInt(rows)).toString()}</p>
          </div>
        </>
      )}
    </section>
  );
}
