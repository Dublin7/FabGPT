import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// Theme types
export type ThemeName = 
  | "cyberpunk"
  | "matrix"
  | "zen"
  | "sunset"
  | "ocean"
  | "sakura"
  | "arcade";

export interface ThemeConfig {
  name: ThemeName;
  displayName: string;
  icon: string;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    cardBorder: string;
    popover: string;
    popoverForeground: string;
    popoverBorder: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    destructive: string;
    destructiveForeground: string;
    border: string;
    input: string;
    ring: string;
    sidebar: string;
    sidebarForeground: string;
    sidebarBorder: string;
    sidebarPrimary: string;
    sidebarPrimaryForeground: string;
    sidebarAccent: string;
    sidebarAccentForeground: string;
    sidebarRing: string;
  };
  font?: string;
  borderRadius?: string;
  specialClass?: string;
  shadows?: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

// Theme configurations
export const themes: Record<ThemeName, ThemeConfig> = {
  cyberpunk: {
    name: "cyberpunk",
    displayName: "Cyberpunk Neon",
    icon: "🌃",
    colors: {
      background: "0 0% 5%",
      foreground: "0 0% 95%",
      card: "0 0% 8%",
      cardForeground: "0 0% 95%",
      cardBorder: "0 0% 12%",
      popover: "0 0% 8%",
      popoverForeground: "0 0% 95%",
      popoverBorder: "0 0% 15%",
      primary: "280 85% 65%",
      primaryForeground: "0 0% 98%",
      secondary: "0 0% 12%",
      secondaryForeground: "0 0% 95%",
      muted: "0 0% 14%",
      mutedForeground: "0 0% 50%",
      accent: "270 85% 70%",
      accentForeground: "0 0% 98%",
      destructive: "0 84% 60%",
      destructiveForeground: "0 0% 98%",
      border: "0 0% 15%",
      input: "0 0% 18%",
      ring: "280 85% 65%",
      sidebar: "0 0% 6%",
      sidebarForeground: "0 0% 95%",
      sidebarBorder: "0 0% 14%",
      sidebarPrimary: "280 85% 65%",
      sidebarPrimaryForeground: "0 0% 98%",
      sidebarAccent: "0 0% 10%",
      sidebarAccentForeground: "0 0% 95%",
      sidebarRing: "280 85% 65%",
    },
    borderRadius: "0.5rem",
    specialClass: "theme-cyberpunk",
    shadows: {
      xs: "0px 2px 0px 0px hsl(280 85% 65% / 0.15)",
      sm: "0px 2px 0px 0px hsl(280 85% 65% / 0.15), 0px 1px 2px -1px hsl(280 85% 65% / 0.10)",
      md: "0px 2px 0px 0px hsl(280 85% 65% / 0.15), 0px 2px 4px -1px hsl(280 85% 65% / 0.10)",
      lg: "0px 2px 0px 0px hsl(280 85% 65% / 0.20), 0px 4px 6px -1px hsl(280 85% 65% / 0.15)",
      xl: "0px 2px 0px 0px hsl(280 85% 65% / 0.20), 0px 8px 10px -1px hsl(280 85% 65% / 0.15)",
    },
  },
  matrix: {
    name: "matrix",
    displayName: "Matrix Terminal",
    icon: "💻",
    colors: {
      background: "0 0% 0%",
      foreground: "120 100% 50%",
      card: "0 0% 2%",
      cardForeground: "120 100% 50%",
      cardBorder: "120 100% 20%",
      popover: "0 0% 2%",
      popoverForeground: "120 100% 50%",
      popoverBorder: "120 100% 20%",
      primary: "120 100% 45%",
      primaryForeground: "0 0% 0%",
      secondary: "120 100% 10%",
      secondaryForeground: "120 100% 50%",
      muted: "120 20% 10%",
      mutedForeground: "120 60% 40%",
      accent: "120 100% 35%",
      accentForeground: "0 0% 0%",
      destructive: "0 100% 40%",
      destructiveForeground: "0 0% 98%",
      border: "120 100% 20%",
      input: "120 20% 8%",
      ring: "120 100% 45%",
      sidebar: "0 0% 1%",
      sidebarForeground: "120 100% 50%",
      sidebarBorder: "120 100% 15%",
      sidebarPrimary: "120 100% 45%",
      sidebarPrimaryForeground: "0 0% 0%",
      sidebarAccent: "120 100% 8%",
      sidebarAccentForeground: "120 100% 50%",
      sidebarRing: "120 100% 45%",
    },
    font: "monospace",
    borderRadius: "0",
    specialClass: "theme-matrix",
  },
  zen: {
    name: "zen",
    displayName: "Zen Garden",
    icon: "🧘",
    colors: {
      background: "0 0% 98%",
      foreground: "0 0% 20%",
      card: "0 0% 100%",
      cardForeground: "0 0% 20%",
      cardBorder: "0 0% 94%",
      popover: "0 0% 100%",
      popoverForeground: "0 0% 20%",
      popoverBorder: "0 0% 94%",
      primary: "0 0% 30%",
      primaryForeground: "0 0% 100%",
      secondary: "0 0% 95%",
      secondaryForeground: "0 0% 20%",
      muted: "0 0% 96%",
      mutedForeground: "0 0% 50%",
      accent: "0 0% 92%",
      accentForeground: "0 0% 20%",
      destructive: "0 60% 50%",
      destructiveForeground: "0 0% 100%",
      border: "0 0% 90%",
      input: "0 0% 88%",
      ring: "0 0% 60%",
      sidebar: "0 0% 96%",
      sidebarForeground: "0 0% 20%",
      sidebarBorder: "0 0% 93%",
      sidebarPrimary: "0 0% 30%",
      sidebarPrimaryForeground: "0 0% 100%",
      sidebarAccent: "0 0% 94%",
      sidebarAccentForeground: "0 0% 20%",
      sidebarRing: "0 0% 60%",
    },
    borderRadius: "1rem",
    specialClass: "theme-zen",
  },
  sunset: {
    name: "sunset",
    displayName: "Sunset Vibes",
    icon: "🌅",
    colors: {
      background: "30 70% 95%",
      foreground: "320 50% 20%",
      card: "30 70% 98%",
      cardForeground: "320 50% 20%",
      cardBorder: "15 60% 90%",
      popover: "30 70% 98%",
      popoverForeground: "320 50% 20%",
      popoverBorder: "15 60% 90%",
      primary: "15 85% 55%",
      primaryForeground: "0 0% 100%",
      secondary: "320 60% 92%",
      secondaryForeground: "320 50% 20%",
      muted: "320 30% 94%",
      mutedForeground: "320 20% 45%",
      accent: "320 75% 55%",
      accentForeground: "0 0% 100%",
      destructive: "0 84% 50%",
      destructiveForeground: "0 0% 98%",
      border: "15 40% 85%",
      input: "15 30% 88%",
      ring: "15 85% 55%",
      sidebar: "30 60% 94%",
      sidebarForeground: "320 50% 20%",
      sidebarBorder: "15 50% 88%",
      sidebarPrimary: "15 85% 55%",
      sidebarPrimaryForeground: "0 0% 100%",
      sidebarAccent: "320 40% 90%",
      sidebarAccentForeground: "320 50% 20%",
      sidebarRing: "15 85% 55%",
    },
    borderRadius: "0.75rem",
    specialClass: "theme-sunset",
  },
  ocean: {
    name: "ocean",
    displayName: "Deep Ocean",
    icon: "🌊",
    colors: {
      background: "200 60% 5%",
      foreground: "200 20% 95%",
      card: "200 50% 8%",
      cardForeground: "200 20% 95%",
      cardBorder: "200 40% 15%",
      popover: "200 50% 8%",
      popoverForeground: "200 20% 95%",
      popoverBorder: "200 40% 15%",
      primary: "195 80% 50%",
      primaryForeground: "0 0% 100%",
      secondary: "200 30% 15%",
      secondaryForeground: "200 20% 95%",
      muted: "200 20% 18%",
      mutedForeground: "200 10% 55%",
      accent: "190 70% 45%",
      accentForeground: "0 0% 100%",
      destructive: "0 70% 50%",
      destructiveForeground: "0 0% 98%",
      border: "200 35% 20%",
      input: "200 25% 18%",
      ring: "195 80% 50%",
      sidebar: "200 55% 6%",
      sidebarForeground: "200 20% 95%",
      sidebarBorder: "200 40% 12%",
      sidebarPrimary: "195 80% 50%",
      sidebarPrimaryForeground: "0 0% 100%",
      sidebarAccent: "200 30% 12%",
      sidebarAccentForeground: "200 20% 95%",
      sidebarRing: "195 80% 50%",
    },
    borderRadius: "0.5rem",
    specialClass: "theme-ocean",
  },
  sakura: {
    name: "sakura",
    displayName: "Sakura Blossom",
    icon: "🌸",
    colors: {
      background: "350 20% 98%",
      foreground: "350 30% 20%",
      card: "350 30% 100%",
      cardForeground: "350 30% 20%",
      cardBorder: "350 20% 94%",
      popover: "350 30% 100%",
      popoverForeground: "350 30% 20%",
      popoverBorder: "350 20% 94%",
      primary: "350 65% 70%",
      primaryForeground: "0 0% 100%",
      secondary: "350 20% 95%",
      secondaryForeground: "350 30% 20%",
      muted: "350 15% 96%",
      mutedForeground: "350 10% 45%",
      accent: "340 55% 75%",
      accentForeground: "350 30% 20%",
      destructive: "0 70% 55%",
      destructiveForeground: "0 0% 100%",
      border: "350 15% 92%",
      input: "350 10% 90%",
      ring: "350 65% 70%",
      sidebar: "350 25% 97%",
      sidebarForeground: "350 30% 20%",
      sidebarBorder: "350 20% 93%",
      sidebarPrimary: "350 65% 70%",
      sidebarPrimaryForeground: "0 0% 100%",
      sidebarAccent: "350 20% 94%",
      sidebarAccentForeground: "350 30% 20%",
      sidebarRing: "350 65% 70%",
    },
    borderRadius: "1rem",
    specialClass: "theme-sakura",
  },
  arcade: {
    name: "arcade",
    displayName: "Retro Arcade",
    icon: "🕹️",
    colors: {
      background: "0 0% 10%",
      foreground: "60 100% 50%",
      card: "0 0% 15%",
      cardForeground: "60 100% 50%",
      cardBorder: "300 100% 50%",
      popover: "0 0% 15%",
      popoverForeground: "60 100% 50%",
      popoverBorder: "300 100% 50%",
      primary: "300 100% 50%",
      primaryForeground: "0 0% 10%",
      secondary: "180 100% 40%",
      secondaryForeground: "0 0% 10%",
      muted: "0 0% 20%",
      mutedForeground: "120 100% 50%",
      accent: "180 100% 50%",
      accentForeground: "0 0% 10%",
      destructive: "0 100% 50%",
      destructiveForeground: "0 0% 100%",
      border: "60 100% 50%",
      input: "0 0% 25%",
      ring: "300 100% 50%",
      sidebar: "0 0% 8%",
      sidebarForeground: "60 100% 50%",
      sidebarBorder: "120 100% 45%",
      sidebarPrimary: "300 100% 50%",
      sidebarPrimaryForeground: "0 0% 10%",
      sidebarAccent: "0 0% 18%",
      sidebarAccentForeground: "60 100% 50%",
      sidebarRing: "300 100% 50%",
    },
    font: "monospace",
    borderRadius: "0",
    specialClass: "theme-arcade",
  },
};

// Theme Context
interface ThemeContextValue {
  currentTheme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  themeConfig: ThemeConfig;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(() => {
    const savedTheme = localStorage.getItem("appTheme") as ThemeName;
    return savedTheme && themes[savedTheme] ? savedTheme : "cyberpunk";
  });

  const applyTheme = (theme: ThemeName) => {
    const config = themes[theme];
    if (!config) return;

    const root = document.documentElement;
    
    // Apply CSS variables
    Object.entries(config.colors).forEach(([key, value]) => {
      const cssVarName = key.replace(/([A-Z])/g, "-$1").toLowerCase();
      root.style.setProperty(`--${cssVarName}`, value);
    });

    // Apply font
    if (config.font) {
      root.style.setProperty("--font-family", config.font);
    }

    // Apply border radius
    if (config.borderRadius) {
      root.style.setProperty("--radius", config.borderRadius);
    }

    // Apply shadows if defined
    if (config.shadows) {
      root.style.setProperty("--shadow-xs", config.shadows.xs);
      root.style.setProperty("--shadow-sm", config.shadows.sm);
      root.style.setProperty("--shadow-md", config.shadows.md);
      root.style.setProperty("--shadow-lg", config.shadows.lg);
      root.style.setProperty("--shadow-xl", config.shadows.xl);
    }

    // Remove all theme classes and add the new one
    const themeClasses = ["theme-cyberpunk", "theme-matrix", "theme-zen", "theme-sunset", "theme-ocean", "theme-sakura", "theme-arcade"];
    root.classList.remove(...themeClasses);
    
    if (config.specialClass) {
      root.classList.add(config.specialClass);
    }

    // Always keep dark class for dark themes
    const darkThemes: ThemeName[] = ["cyberpunk", "matrix", "ocean", "arcade"];
    if (darkThemes.includes(theme)) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const setTheme = (theme: ThemeName) => {
    setCurrentTheme(theme);
    localStorage.setItem("appTheme", theme);
    applyTheme(theme);
  };

  useEffect(() => {
    applyTheme(currentTheme);
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, themeConfig: themes[currentTheme] }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};