import { useState } from "react";
import { X, Copy, Check, Maximize2, Minimize2, Code, FileText, Download } from "lucide-react";
import { toast } from "sonner";

export interface Artifact {
  id: string;
  type: "code" | "document" | "html";
  title: string;
  content: string;
  language?: string;
}

interface ArtifactViewerProps {
  artifact: Artifact | null;
  onClose: () => void;
}

const ArtifactViewer = ({ artifact, onClose }: ArtifactViewerProps) => {
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<"source" | "preview">("source");

  if (!artifact) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = artifact.language === "html" ? "html" : artifact.language === "python" ? "py" : artifact.language === "javascript" || artifact.language === "jsx" ? "js" : artifact.language === "typescript" || artifact.language === "tsx" ? "ts" : artifact.language === "css" ? "css" : "txt";
    const blob = new Blob([artifact.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${artifact.title.replace(/\s+/g, "-").toLowerCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const isPreviewable = artifact.type === "html" || artifact.language === "html";

  return (
    <div className={`flex flex-col border-l border-border glass-strong ${fullscreen ? "fixed inset-0 z-50" : "h-full"}`}>
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          {artifact.type === "code" ? <Code className="h-4 w-4 shrink-0 text-accent" /> : <FileText className="h-4 w-4 shrink-0 text-primary" />}
          <span className="truncate text-sm font-medium text-foreground">{artifact.title}</span>
          {artifact.language && <span className="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{artifact.language}</span>}
        </div>
        <div className="flex items-center gap-1">
          {isPreviewable && (
            <div className="mr-2 flex rounded-lg bg-secondary p-0.5">
              <button onClick={() => setActiveTab("source")} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${activeTab === "source" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Source</button>
              <button onClick={() => setActiveTab("preview")} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${activeTab === "preview" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>Preview</button>
            </div>
          )}
          <button onClick={handleDownload} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Download"><Download className="h-4 w-4" /></button>
          <button onClick={handleCopy} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Copy">{copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}</button>
          <button onClick={() => setFullscreen(!fullscreen)} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title={fullscreen ? "Minimize" : "Maximize"}>{fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Close"><X className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {activeTab === "preview" && isPreviewable ? (
          <iframe srcDoc={artifact.content} className="h-full w-full border-0 bg-white" sandbox="allow-scripts" title="Preview" />
        ) : (
          <div className="p-4">
            <pre className="overflow-x-auto rounded-xl bg-background p-4 text-sm leading-relaxed">
              <code className="font-mono text-foreground">{artifact.content}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtifactViewer;
