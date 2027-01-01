import { useEffect, useState } from "react"

export type Theme = "system" | "light" | "dark"

function storedTheme(): Theme {
  try {
    const saved = localStorage.getItem("hd-theme")
    if (saved === "light" || saved === "dark") return saved
  } catch { /* System appearance remains available without storage. */ }
  return "system"
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(storedTheme)
  const [isDark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)")
    function apply() {
      const dark = theme === "system" ? media.matches : theme === "dark"
      document.documentElement.classList.toggle("light", !dark)
      document.documentElement.classList.toggle("dark", dark)
      setDark(dark)
    }
    apply()
    try { localStorage.setItem("hd-theme", theme) } catch { /* Session only */ }
    if (theme !== "system") return
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [theme])
  return { theme, setTheme, isDark }
}
