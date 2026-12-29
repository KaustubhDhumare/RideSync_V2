"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

const ThemeContext = createContext({
  theme: "light",
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");

  useEffect(() => {
    const stored = localStorage.getItem("ridersync_theme");
    const initial = stored === "dark" ? "dark" : "light";
    setThemeState(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const applyTheme = useCallback((resolved) => {
    setThemeState(resolved);
    localStorage.setItem("ridersync_theme", resolved);
    document.documentElement.setAttribute("data-theme", resolved);
  }, []);

  const setTheme = useCallback(
    (nextTheme) => {
      applyTheme(nextTheme === "light" ? "light" : "dark");
    },
    [applyTheme]
  );

  /**
   * Toggles between light and dark mode with a circular clip-path reveal
   * expanding straight from the clicked button using the View Transitions API.
   */
  const toggleTheme = useCallback(
    (event) => {
      const current =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "dark"
          : "light";
      const next = current === "dark" ? "light" : "dark";

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const supportsVT =
        typeof document !== "undefined" &&
        typeof document.startViewTransition === "function";

      if (!supportsVT || prefersReduced) {
        applyTheme(next);
        return;
      }

      // Compute ripple origin from clicked button center (fallback to event coords)
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      if (event?.currentTarget instanceof Element) {
        const rect = event.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else if (
        typeof event?.clientX === "number" &&
        typeof event?.clientY === "number"
      ) {
        x = event.clientX;
        y = event.clientY;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.classList.add("theme-transitioning");

      const transition = document.startViewTransition(() => {
        applyTheme(next);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Ignore aborted transition cleanly
        });

      transition.finished.finally(() => {
        document.documentElement.classList.remove("theme-transitioning");
      });
    },
    [applyTheme]
  );

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      toggleTheme,
      setTheme,
    }),
    [theme, toggleTheme, setTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
