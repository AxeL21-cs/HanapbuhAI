import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

try {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (error) {
  document.getElementById("root").innerHTML = `
    <main style="min-height:100vh;background:#f6f3ea;color:#172018;font-family:Trebuchet MS,Segoe UI,sans-serif;padding:32px">
      <h1>HanapBuhAI could not start</h1>
      <pre style="white-space:pre-wrap;background:white;border:1px solid #ddd;padding:16px;border-radius:6px">${error.message}</pre>
    </main>
  `;
  throw error;
}
