import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { registerWebMcpTools } from "./utils/registerWebMcpTools.js";
import "./index.css";
import "./cloud-theme.css";

registerWebMcpTools();

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <StrictMode><App /></StrictMode>
  </BrowserRouter>,
);
