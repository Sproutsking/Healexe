import { useEffect } from "react";
import { useLayoutEffect, useState } from "react";
import "../styles.css";
import { AppShell } from "./AppShell.jsx";
import { mountApp } from "./appController.js";

const FONTS = `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Instrument+Sans:wght@400;600&family=JetBrains+Mono:wght@500&display=swap`;

export default function HealexerApp() {
  const [view, setView] = useState(null);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONTS;
    document.head.appendChild(link);
    const cleanupApp = mountApp(setView);
    return () => {
      cleanupApp();
      link.remove();
      document.documentElement.removeAttribute("data-theme");
    };
  }, []);

  useLayoutEffect(() => {
    if (!view?.focusId) return;
    const input = document.getElementById(view.focusId);
    if (!input) return;
    input.focus();
    if (typeof input.setSelectionRange === "function") {
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, [view]);

  return <AppShell view={view} />;
}
