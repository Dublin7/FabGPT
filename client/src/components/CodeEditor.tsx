import { useState, useRef, useEffect } from "react";
import { Play, Copy, Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CodeEditorProps {
  initialCode?: string;
  initialLanguage?: string;
  onSave?: (code: string, language: string) => void;
}

const defaultHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    h1 { color: #2563eb; }
  </style>
</head>
<body>
  <h1>Hello, World!</h1>
  <p>Start coding to see your live preview.</p>
  <button onclick="alert('Hello!')">Click me</button>
</body>
</html>`;

export default function CodeEditor({
  initialCode = defaultHTML,
  initialLanguage = "html",
  onSave,
}: CodeEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [language, setLanguage] = useState(initialLanguage);
  const [previewContent, setPreviewContent] = useState("");
  const [previewKey, setPreviewKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    updatePreview();
  }, [code, language]);

  const updatePreview = () => {
    let htmlContent = "";

    if (language === "html") {
      htmlContent = code;
    } else if (language === "javascript") {
      // Wrap JS in basic HTML
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: system-ui, sans-serif; padding: 1rem; }
            pre { background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; }
          </style>
        </head>
        <body>
          <div id="output"></div>
          <script>
            const log = console.log;
            const output = document.getElementById('output');
            console.log = (...args) => {
              log(...args);
              const p = document.createElement('pre');
              p.textContent = args.join(' ');
              output.appendChild(p);
            };
            try {
              ${code}
            } catch (e) {
              const p = document.createElement('pre');
              p.style.color = 'red';
              p.textContent = 'Error: ' + e.message;
              output.appendChild(p);
            }
          </script>
        </body>
        </html>
      `;
    } else if (language === "css") {
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            ${code}
          </style>
        </head>
        <body>
          <h1>CSS Preview</h1>
          <p>Apply your styles to elements above</p>
          <button>Button</button>
          <div class="container">Container</div>
        </body>
        </html>
      `;
    }

    setPreviewContent(htmlContent);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied to clipboard" });
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `code.${language === "html" ? "html" : "js"}`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded successfully" });
  };

  const handleReset = () => {
    setCode(defaultHTML);
    setLanguage("html");
    setPreviewKey((k) => k + 1);
  };

  const handleRun = () => {
    setPreviewKey((k) => k + 1);
    if (onSave) {
      onSave(code, language);
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-40" data-testid="select-language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="html">HTML</SelectItem>
            <SelectItem value="javascript">JavaScript</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="default"
            onClick={handleCopy}
            data-testid="button-copy"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={handleDownload}
            data-testid="button-download"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={handleReset}
            data-testid="button-reset"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            size="default"
            onClick={handleRun}
            data-testid="button-run"
          >
            <Play className="h-4 w-4 mr-2" />
            Run
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Code</h3>
          <Textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 font-mono text-sm resize-none"
            placeholder="Write your code here..."
            data-testid="input-code"
          />
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Preview</h3>
          <div className="flex-1 border rounded-md bg-white">
            <iframe
              ref={iframeRef}
              key={previewKey}
              srcDoc={previewContent}
              className="w-full h-full rounded-md"
              sandbox="allow-scripts allow-modals allow-forms allow-popups"
              title="Code Preview"
              data-testid="iframe-preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
