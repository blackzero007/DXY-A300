import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Settings from "@/pages/Settings";
import Achievements from "@/pages/Achievements";
import PetSelect from "@/pages/PetSelect";
import Diary from "@/pages/Diary";
import FriendPet from "@/pages/FriendPet";
import Statistics from "@/pages/Statistics";
import { usePetDecay } from "@/hooks/usePetDecay";

function AppContent() {
  usePetDecay();
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/achievements" element={<Achievements />} />
      <Route path="/pets" element={<PetSelect />} />
      <Route path="/diary" element={<Diary />} />
      <Route path="/friend" element={<FriendPet />} />
      <Route path="/statistics" element={<Statistics />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
