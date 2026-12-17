import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Booth from "./pages/Booth";
import Editor from "./pages/Editor";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/booth" element={<Booth />} />
      <Route path="/editor" element={<Editor />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}