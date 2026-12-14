import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import "@fontsource-variable/vazirmatn";
import "./styles/index.css";
import { App } from "./App";

// HashRouter (URLs en /#/alphabet) : GitHub Pages ne sait pas renvoyer index.html
// pour une URL inconnue ; avec le hash, le serveur ne voit jamais que « / ».
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
