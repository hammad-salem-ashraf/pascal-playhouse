import { Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Project from "@/pages/Project";
import Triangle from "@/pages/Triangle";
import Calculator from "@/pages/Calculator";
import Benchmarks from "@/pages/Benchmarks";
import Visualizer from "@/pages/Visualizer";
import Tutorials from "@/pages/Tutorials";
import Tutor from "@/pages/Tutor";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import { AuthProvider } from "@/auth/AuthProvider";
import RequireAuth from "@/auth/RequireAuth";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/project" element={<Project />} />
          <Route path="/triangle" element={<Triangle />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/benchmarks" element={<Benchmarks />} />
          <Route path="/visualizer" element={<Visualizer />} />
          <Route path="/tutorials" element={<Tutorials />} />
          <Route path="/tutor" element={<Tutor />} />
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
