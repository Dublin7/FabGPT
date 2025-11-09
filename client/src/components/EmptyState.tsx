import { MessageSquare, Sparkles, Code, Lightbulb } from "lucide-react";
import { Card } from "@/components/ui/card";

interface EmptyStateProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  {
    icon: Sparkles,
    text: "Help me brainstorm ideas for a new project",
  },
  {
    icon: Code,
    text: "Explain how async/await works in JavaScript",
  },
  {
    icon: Lightbulb,
    text: "What are the best practices for React hooks?",
  },
  {
    icon: MessageSquare,
    text: "Write a function to validate email addresses",
  },
];

export default function EmptyState({ onSuggestionClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-12">
      <div className="text-center mb-8 max-w-2xl">
        <h1 className="text-2xl font-semibold mb-2" data-testid="text-welcome">
          Welcome to Your AI Assistant
        </h1>
        <p className="text-muted-foreground">
          Start a conversation and get help with coding, ideas, or anything else
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl w-full">
        {suggestions.map((suggestion, index) => (
          <Card
            key={index}
            className="p-4 hover-elevate active-elevate-2 cursor-pointer transition-all"
            onClick={() => onSuggestionClick(suggestion.text)}
            data-testid={`button-suggestion-${index}`}
          >
            <div className="flex items-start gap-3">
              <suggestion.icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm">{suggestion.text}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
