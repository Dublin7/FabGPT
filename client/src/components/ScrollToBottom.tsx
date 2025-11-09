import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ScrollToBottomProps {
  onClick: () => void;
  show: boolean;
}

export default function ScrollToBottom({ onClick, show }: ScrollToBottomProps) {
  if (!show) return null;

  return (
    <div className="absolute bottom-24 right-6 z-10">
      <Button
        variant="secondary"
        size="icon"
        onClick={onClick}
        className="rounded-full shadow-lg"
        data-testid="button-scroll-bottom"
      >
        <ArrowDown className="h-4 w-4" />
      </Button>
    </div>
  );
}
