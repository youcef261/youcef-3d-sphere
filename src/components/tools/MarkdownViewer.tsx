import { motion } from "framer-motion";
import { Copy, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface MarkdownViewerProps {
  result: string;
  isStreaming: boolean;
  onClear: () => void;
}

const MarkdownViewer = ({ result, isStreaming, onClear }: MarkdownViewerProps) => {
  const downloadMd = () => {
    const blob = new Blob([result], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `result-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  };

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="flex items-center justify-end gap-1 mb-3">
        <button onClick={downloadMd} className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
          <Download className="h-3 w-3" />
        </button>
        <button
          onClick={() => { navigator.clipboard.writeText(result); toast.success("Copied!"); }}
          className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button onClick={onClear} className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card rounded-2xl p-5 max-w-2xl mx-auto prose prose-sm dark:prose-invert max-w-none"
      >
        <ReactMarkdown
          components={{
            code(props: any) {
              const { children, className, node, ...rest } = props;
              const match = /language-(\w+)/.exec(className || "");
              return match ? (
                <SyntaxHighlighter style={oneDark} language={match[1]} customStyle={{ borderRadius: "0.75rem", fontSize: "0.8rem" }}>
                  {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...rest}>{children}</code>
              );
            },
          }}
        >
          {result}
        </ReactMarkdown>
        {isStreaming && <span className="inline-block w-2 h-4 bg-primary animate-pulse rounded-sm ml-0.5" />}
      </motion.div>
    </div>
  );
};

export default MarkdownViewer;
