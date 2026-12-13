import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

async function start() {
  let Page = App;
  // The admin page only exists under `npm run dev`; the build drops this branch.
  if (import.meta.env.DEV && window.location.pathname.replace(/\/$/, "") === "/admin") {
    Page = (await import("./admin/Admin.jsx")).default;
  }
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <Page />
    </StrictMode>,
  );
}

start();
