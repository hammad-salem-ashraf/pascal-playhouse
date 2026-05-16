import { Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Triangle from "@/pages/Triangle";
import Calculator from "@/pages/Calculator";
import Benchmarks from "@/pages/Benchmarks";
import Visualizer from "@/pages/Visualizer";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/triangle" element={<Triangle />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/benchmarks" element={<Benchmarks />} />
        <Route path="/visualizer" element={<Visualizer />} />
      </Route>
    </Routes>
  );
}
