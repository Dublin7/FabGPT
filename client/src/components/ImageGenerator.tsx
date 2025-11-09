import { useState } from "react";
import { Sparkles, Download, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { GeneratedImage } from "@shared/schema";

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<"openai" | "gemini">("gemini");
  const { toast } = useToast();

  const { data: images = [], isLoading: isLoadingImages } = useQuery<GeneratedImage[]>({
    queryKey: ["/api/images"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/generate-image", "POST", {
        prompt,
        provider,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      setPrompt("");
      toast({ title: "Image generated successfully!" });
    },
    onError: (error: any) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: "Please enter a prompt",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate();
  };

  const handleDownload = (imageUrl: string, index: number) => {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `generated-image-${index + 1}.png`;
    a.click();
    toast({ title: "Image downloaded" });
  };

  const handleCopyPrompt = (promptText: string) => {
    navigator.clipboard.writeText(promptText);
    toast({ title: "Prompt copied to clipboard" });
  };

  return (
    <div className="flex flex-col h-full gap-6 p-6 max-w-6xl mx-auto">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold" data-testid="text-title">
          Image Generator
        </h2>

        <div className="flex gap-2">
          <Select value={provider} onValueChange={(v: any) => setProvider(v)}>
            <SelectTrigger className="w-40" data-testid="select-provider">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gemini">Gemini</SelectItem>
              <SelectItem value="openai">OpenAI</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the image you want to generate..."
            className="min-h-[100px]"
            data-testid="input-prompt"
          />
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !prompt.trim()}
            className="w-full"
            data-testid="button-generate"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {generateMutation.isPending ? "Generating..." : "Generate Image"}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoadingImages ? (
          <div className="text-center text-muted-foreground py-12">
            Loading images...
          </div>
        ) : images.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">
            <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No images generated yet</p>
            <p className="text-sm">Create your first image above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <Card
                key={image.id}
                className="overflow-hidden hover-elevate"
                data-testid={`card-image-${index}`}
              >
                <div className="aspect-square bg-muted relative">
                  <img
                    src={image.imageUrl}
                    alt={image.prompt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <p className="text-sm line-clamp-2">{image.prompt}</p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyPrompt(image.prompt)}
                      data-testid={`button-copy-prompt-${index}`}
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy Prompt
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(image.imageUrl, index)}
                      data-testid={`button-download-${index}`}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
