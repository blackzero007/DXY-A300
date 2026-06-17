import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Settings from "@/pages/Settings";
import Achievements from "@/pages/Achievements";
import PetSelect from "@/pages/PetSelect";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/pets" element={<PetSelect />} />
      </Routes>
    </Router>
  );
}
