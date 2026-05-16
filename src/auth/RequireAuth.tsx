import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export default function RequireAuth({ children }: { children: JSX.Element }) {
  const { session, loading } = useAuth();
  if (loading) return <div className="p-12 text-sm text-zinc-400 font-mono">Loading session…</div>;
  if (!session) return <Navigate to="/auth" replace />;
  return children;
}
