import { useState } from "react";
import { motion } from "framer-motion";
import { Code, Eye, Copy, Trash2, Maximize2, Minimize2, Download } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface PreviewViewerProps {
  result: string;
  isStreaming: boolean;
  onClear: () => void;
  onContinueEdit?: (existingCode: string) => void;
}

function extractHtml(md: string): string | null {
  const match = md.match(/```html\s*\n([\s\S]*?)```/);
  return match ? match[1].trim() : null;
}

const PreviewViewer = ({ result, isStreaming, onClear, onContinueEdit }: PreviewViewerProps) => {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [fullscreen, setFullscreen] = useState(false);
  const html = extractHtml(result);

  const downloadHtml = () => {
    const content = html || result;
    const blob = new Blob([content], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `project-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  };

  return (
    <div className={`flex flex-col h-full ${fullscreen ? "fixed inset-0 z-50 bg-background" : ""}`}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/30 glass-card">
        <div className="flex rounded-xl bg-secondary/50 p-0.5">
          <button
            onClick={() => setTab("preview")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              tab === "preview" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button
            onClick={() => setTab("code")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              tab === "code" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Code className="h-3.5 w-3.5" /> Code
          </button>
        </div>
        <div className="flex items-center gap-1">
          {html && onContinueEdit && !isStreaming && (
            <button
              onClick={() => onContinueEdit(html)}
              className="rounded-lg glass px-2.5 py-1.5 text-xs text-primary hover:bg-primary/10 font-medium transition-colors"
            >
              Edit More
            </button>
          )}
          <button
            onClick={downloadHtml}
            className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <Download className="h-3 w-3" />
          </button>
          <button
            onClick={() => { navigator.clipboard.writeText(html || result); toast.success("Copied!"); }}
            className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <Copy className="h-3 w-3" />
          </button>
          <button
            onClick={() => setFullscreen(!fullscreen)}
            className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            {fullscreen ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          </button>
          <button
            onClick={onClear}
            className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {tab === "preview" && html ? (
          <iframe srcDoc={html} className="h-full w-full border-0 bg-white rounded-b-2xl" sandbox="allow-scripts allow-modals" title="Preview" />
        ) : tab === "preview" && !html && isStreaming ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Generating website...</p>
            </div>
          </div>
        ) : tab === "preview" && !html ? (
          <div className="p-4 max-w-2xl mx-auto overflow-y-auto h-full">
            <div className="glass-card rounded-2xl p-4 prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{result}</ReactMarkdown>
              {isStreaming && <span className="inline-block w-2 h-4 bg-primary animate-pulse rounded-sm ml-0.5" />}
            </div>
          </div>
        ) : (
          <div className="p-4 overflow-y-auto h-full">
            <SyntaxHighlighter style={oneDark} language="html" customStyle={{ borderRadius: "1rem", fontSize: "0.8rem" }}>
              {html || result}
            </SyntaxHighlighter>
            {isStreaming && <span className="inline-block w-2 h-4 bg-primary animate-pulse rounded-sm ml-0.5 mt-2" />}
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewViewer;
