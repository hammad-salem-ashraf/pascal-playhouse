import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/triangle", label: "Triangle" },
  { to: "/calculator", label: "nCr Calculator" },
  { to: "/benchmarks", label: "Benchmarks" },
  { to: "/visualizer", label: "Visualizer" },
];

export default function Layout() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-emerald-100">
      <nav className="border-b border-zinc-200 bg-zinc-50/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <NavLink to="/" className="font-serif text-2xl italic tracking-tight">
              Pascal &amp; Co.
            </NavLink>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-500">
              {navItems.slice(1).map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={({ isActive }) =>
                    `hover:text-zinc-900 transition-colors ${isActive ? "text-zinc-900" : ""}`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 font-mono text-[10px] text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            SYSTEM_READY
          </div>
        </div>
      </nav>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-zinc-200 mt-24 py-10 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <span className="font-serif italic text-xl">Pascal &amp; Co.</span>
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-tighter">
              v1.0.0
            </span>
          </div>
          <p className="text-xs text-zinc-500 max-w-md">
            A computational lab for binomial coefficients and discrete structures.
          </p>
        </div>
      </footer>
    </div>
  );
}
