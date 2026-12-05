import { useEffect, useState } from "react";

export function useTheme() {
  const [dark, setDark] = useState(() => {
    try {
      return window.localStorage.getItem("idframe-theme") === "dark";
    } catch {
      return false;
    } // Default to light mode if storage is blocked.
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      window.localStorage.setItem("idframe-theme", dark ? "dark" : "light");
    } catch {
      /* Browsers with blocked storage still support theme switching. */
    }
  }, [dark]);
  return { dark, setDark };
}
