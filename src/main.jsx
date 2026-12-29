import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// After a new version is uploaded, a tab still open on the old one may ask for a file that
// is gone. Reload to get the new version, at most once a minute so it can't loop.
window.addEventListener("vite:preloadError", () => {
  const last = Number(sessionStorage.getItem("reloaded-at"));
  if (navigator.onLine && Date.now() - last > 60_000) {
    sessionStorage.setItem("reloaded-at", String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
