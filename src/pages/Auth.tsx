import { FormEvent, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/auth/AuthProvider";

export default function Auth() {
  const { session } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/dashboard" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: name || email.split("@")[0] },
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      nav("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError(null);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin + "/dashboard",
      });
      if (result.error) {
        setError(result.error.message ?? "Google sign-in failed");
        return;
      }
      if (result.redirected) return;
      nav("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Google sign-in failed");
    }
  };

  return (
    <section className="max-w-md mx-auto px-6 py-20">
      <header className="mb-8">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          {mode === "signin" ? "Welcome back" : "Create account"}
        </span>
        <h1 className="text-3xl font-medium tracking-tight mt-2">
          {mode === "signin" ? "Sign in" : "Join the lab"}
        </h1>
      </header>

      <button
        onClick={google}
        className="w-full mb-4 bg-white border border-zinc-200 hover:bg-zinc-50 transition-colors py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2"
      >
        Continue with Google
      </button>

      <div className="flex items-center gap-3 my-5">
        <div className="h-px flex-1 bg-zinc-200" />
        <span className="text-[10px] uppercase font-mono text-zinc-400">or email</span>
        <div className="h-px flex-1 bg-zinc-200" />
      </div>

      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1 uppercase tracking-wide">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-zinc-200 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1 uppercase tracking-wide">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white border border-zinc-200 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1 uppercase tracking-wide">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-zinc-200 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-zinc-900 text-white py-2 rounded-md text-sm font-medium hover:bg-zinc-800 disabled:opacity-50"
        >
          {busy ? "…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="text-sm text-zinc-500 mt-6 text-center">
        {mode === "signin" ? "No account yet? " : "Already registered? "}
        <button
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="text-emerald-700 font-medium hover:underline"
        >
          {mode === "signin" ? "Create one" : "Sign in"}
        </button>
      </p>
    </section>
  );
}
