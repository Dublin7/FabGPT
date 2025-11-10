import { motion, AnimatePresence } from "framer-motion";
import { useTheme, ThemeName } from "@/contexts/ThemeContext";
import { themes } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";

export default function ThemeSwitcher() {
  const { currentTheme, setTheme } = useTheme();

  const handleThemeChange = (theme: ThemeName) => {
    // Add a transition class before changing theme
    document.documentElement.classList.add("theme-transitioning");
    
    setTimeout(() => {
      setTheme(theme);
      setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 50);
    }, 50);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-center gap-3">
          <span className="text-sm font-medium text-muted-foreground mr-2">Theme:</span>
          <div className="flex items-center gap-2">
            {(Object.keys(themes) as ThemeName[]).map((themeName) => {
              const theme = themes[themeName];
              const isActive = currentTheme === themeName;
              
              return (
                <motion.button
                  key={themeName}
                  onClick={() => handleThemeChange(themeName)}
                  className={cn(
                    "relative p-3 rounded-lg transition-all duration-300",
                    "hover:scale-105 active:scale-95",
                    "border-2",
                    isActive
                      ? "border-primary shadow-lg shadow-primary/50"
                      : "border-border hover:border-primary/50"
                  )}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  data-testid={`button-theme-${themeName}`}
                >
                  {/* Glowing effect for active theme */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 rounded-lg"
                        style={{
                          background: `radial-gradient(circle at center, hsl(var(--primary) / 0.3) 0%, transparent 70%)`,
                        }}
                      />
                    )}
                  </AnimatePresence>
                  
                  {/* Theme icon */}
                  <div className="relative flex flex-col items-center gap-1">
                    <span className="text-2xl">{theme.icon}</span>
                    <span className="text-xs font-medium whitespace-nowrap">
                      {theme.displayName}
                    </span>
                  </div>
                  
                  {/* Color preview dots */}
                  <div className="flex gap-0.5 mt-1 justify-center">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
                    />
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: `hsl(${theme.colors.accent})` }}
                    />
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: `hsl(${theme.colors.background})` }}
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}