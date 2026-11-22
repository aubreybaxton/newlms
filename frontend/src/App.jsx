
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import SDashboard from "./Student/Pages/SDashboard";
import SAttendance from "./Student/Pages/SAttendance";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/dashboard" element={<SDashboard />} />

        <Route path="/attendance" element={<SAttendance />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
