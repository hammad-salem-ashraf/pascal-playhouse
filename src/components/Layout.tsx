import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";

const navItems = [
  { to: "/project", label: "Project" },
  { to: "/triangle", label: "Triangle" },
  { to: "/calculator", label: "nCr Calculator" },
  { to: "/benchmarks", label: "Benchmarks" },
  { to: "/visualizer", label: "Visualizer" },
  { to: "/tutorials", label: "Tutorials" },
  { to: "/tutor", label: "AI Tutor" },
];

export default function Layout() {
  const { session, user, signOut } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-emerald-100">
      <nav className="border-b border-zinc-200 bg-zinc-50/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-8 min-w-0">
            <NavLink to="/" className="font-serif text-2xl italic tracking-tight shrink-0">
              Pascal &amp; Co.
            </NavLink>
            <div className="hidden lg:flex items-center gap-5 text-sm font-medium text-zinc-500 min-w-0">
              {navItems.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={({ isActive }) =>
                    `hover:text-zinc-900 transition-colors whitespace-nowrap ${
                      isActive ? "text-zinc-900" : ""
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {session ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `hidden sm:inline text-sm font-medium ${
                      isActive ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-900"
                    }`
                  }
                >
                  Dashboard
                </NavLink>
                <button
                  onClick={() => signOut().then(() => nav("/"))}
                  className="text-xs px-3 py-1.5 rounded-md ring-1 ring-zinc-200 hover:bg-zinc-100"
                  title={user?.email ?? ""}
                >
                  Sign out
                </button>
              </>
            ) : (
              <NavLink
                to="/auth"
                className="text-xs px-3 py-1.5 rounded-md bg-zinc-900 text-white hover:bg-zinc-800"
              >
                Sign in
              </NavLink>
            )}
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
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-tighter">v1.0.0</span>
          </div>
          <p className="text-xs text-zinc-500 max-w-md">
            A computational lab for binomial coefficients and discrete structures.
          </p>
        </div>
      </footer>
    </div>
  );
}
