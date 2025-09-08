import { Routes, Route, Link } from "react-router-dom";

import Login from "./components/login";
import Register from "./components/register";

export default function App() {
  return (
    <div>
  
      {/* Routes */}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Register />} />
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
      </Routes>
    </div>
  );
}
