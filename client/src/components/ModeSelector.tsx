import { Eye, Camera, Zap, Sparkles, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ModeSelectorProps {
  mode: "observer" | "vision" | "copilot" | "stillness" | "podcast";
  onModeChange: (mode: "observer" | "vision" | "copilot" | "stillness" | "podcast") => void;
}

const modes = [
  {
    id: "observer" as const,
    icon: Eye,
    label: "Observer",
    description: "Watches screens or documents and offers context-aware suggestions without intruding"
  },
  {
    id: "vision" as const,
    icon: Camera,
    label: "Vision",
    description: "Interprets camera input to identify, describe, or assist with real-world objects"
  },
  {
    id: "copilot" as const,
    icon: Zap,
    label: "Copilot",
    description: "Active collaborator that runs code, summarizes, organizes, and anticipates next steps"
  },
  {
    id: "stillness" as const,
    icon: Sparkles,
    label: "Stillness",
    description: "Quiet presence mode with minimized responses and calm guidance"
  },
  {
    id: "podcast" as const,
    icon: Radio,
    label: "Podcast Studio",
    description: "Interactive podcast with AI hosts and call-in feature for live discussions"
  }
];

export default function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-lg border border-border bg-background/50 backdrop-blur-sm">
      {modes.map((m) => {
        const isActive = mode === m.id;
        const Icon = m.icon;
        
        return (
          <Tooltip key={m.id}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                data-testid={`button-mode-${m.id}`}
                onClick={() => onModeChange(m.id)}
                className={`
                  relative transition-all duration-300 px-3 py-1.5
                  ${isActive 
                    ? 'bg-primary/20 text-primary border border-primary/30 shadow-[0_0_20px_rgba(168,85,247,0.3)] dark:shadow-[0_0_20px_rgba(168,85,247,0.5)]' 
                    : 'hover:bg-primary/10 hover:text-primary/80 hover:border-primary/20'
                  }
                `}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-medium">{m.label}</span>
                  {isActive && (
                    <div className="absolute inset-0 rounded-md bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 animate-pulse pointer-events-none" />
                  )}
                </div>
              </Button>
            </TooltipTrigger>
            <TooltipContent 
              side="bottom" 
              className="max-w-xs bg-popover/95 backdrop-blur-sm border-primary/20"
            >
              <div className="space-y-1">
                <div className="font-semibold text-primary">{m.label} Mode</div>
                <div className="text-xs text-muted-foreground">{m.description}</div>
              </div>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}