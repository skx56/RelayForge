import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
} from "react";
import { Moon, Sun } from "lucide-react";

const Theme = createContext(null);
const key = "syntra.theme";

export function ThemeProvider({ children }) {
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem(key) === "light";
    } catch {
      return false;
    }
  });
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
  }, [light]);

  function toggle() {
    setLight(!light);
    try {
      localStorage.setItem(key, light ? "dark" : "light");
    } catch {
      /* Storage may be disabled. Keep the selection in memory. */
    }
  }
  return <Theme.Provider value={{ light, toggle }}>{children}</Theme.Provider>;
}

export function useTheme() {
  return useContext(Theme);
}

export function ThemeSwitch() {
  const { light, toggle } = useTheme();
  const label = light ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button
      className="theme-switch"
      type="button"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
