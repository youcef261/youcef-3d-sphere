import { useState, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { motion } from "framer-motion";
import { Copy, Check, RotateCcw, Pencil, PanelRightOpen, ThumbsUp, ThumbsDown } from "lucide-react";
import { toast } from "sonner";
import { extractArtifacts } from "@/lib/artifact-utils";
import type { Artifact } from "@/components/ArtifactViewer";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  index: number;
  onRegenerate?: () => void;
  onEdit?: (content: string) => void;
  onOpenArtifact?: (artifact: Artifact) => void;
}

const ChatMessage = ({ role, content, index, onRegenerate, onEdit, onOpenArtifact }: ChatMessageProps) => {
  const isUser = role === "user";
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(content);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const artifacts = !isUser ? extractArtifacts(content) : [];

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  }, [content]);

  const handleEditSubmit = () => {
    if (editText.trim() && onEdit) {
      onEdit(editText.trim());
      setEditing(false);
    }
  };

  const handleFeedback = (type: "up" | "down") => {
    setFeedback(type);
    toast.success(type === "up" ? "Thanks for the feedback! 👍" : "We'll improve! Thanks 🙏");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3), ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`group flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: Math.min(index * 0.05, 0.3) + 0.1, type: "spring", stiffness: 300 }}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full overflow-hidden"
      >
        {isUser ? (
          <div className="flex h-full w-full items-center justify-center bg-primary/20 text-primary text-xs font-bold">U</div>
        ) : (
          <img src="/logo.png" alt="AI" className="h-full w-full object-cover" />
        )}
      </motion.div>

      <div className="flex max-w-[80%] flex-col gap-1">
        {editing ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="min-h-[80px] w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <div className="flex gap-2">
              <button onClick={handleEditSubmit} className="rounded-lg bg-primary px-3 py-1 text-xs text-primary-foreground">Send</button>
              <button onClick={() => setEditing(false)} className="rounded-lg bg-secondary px-3 py-1 text-xs text-muted-foreground">Cancel</button>
            </div>
          </motion.div>
        ) : (
          <div
            className={`rounded-2xl px-4 py-3 ${
              isUser
                ? "rounded-tr-sm bg-chat-user text-primary-foreground"
                : "rounded-tl-sm glass text-chat-ai-foreground"
            }`}
          >
            <div className="prose prose-sm dark:prose-invert max-w-none break-words [&_p]:leading-relaxed [&_li]:leading-relaxed">
              <ReactMarkdown
                components={{
                  code({ node, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeStr = String(children).replace(/\n$/, "");
                    if (match) {
                      return (
                        <div className="relative group/code my-2">
                          <div className="flex items-center justify-between rounded-t-lg bg-secondary/80 px-3 py-1.5 border border-b-0 border-border">
                            <span className="text-xs text-muted-foreground font-mono">{match[1]}</span>
                            <button
                              onClick={() => { navigator.clipboard.writeText(codeStr); toast.success("Code copied"); }}
                              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                            >
                              <Copy className="h-3 w-3" /> Copy
                            </button>
                          </div>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ margin: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, border: `1px solid hsl(215 28% 17%)`, borderTop: 'none', fontSize: '0.8rem' }}
                          >
                            {codeStr}
                          </SyntaxHighlighter>
                        </div>
                      );
                    }
                    return (
                      <code className="rounded bg-secondary/50 px-1.5 py-0.5 text-accent font-mono text-xs" {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          </div>
        )}

        {/* Artifact buttons */}
        {!editing && artifacts.length > 0 && onOpenArtifact && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {artifacts.map((artifact) => (
              <motion.button
                key={artifact.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenArtifact(artifact)}
                className="flex items-center gap-1.5 rounded-lg border border-border glass px-2.5 py-1.5 text-xs text-muted-foreground transition-all hover:border-primary/50 hover:text-primary"
              >
                <PanelRightOpen className="h-3.5 w-3.5" />
                <span>{artifact.title}</span>
                {artifact.language && (
                  <span className="rounded bg-secondary/50 px-1 py-0.5 text-[10px] font-mono">{artifact.language}</span>
                )}
              </motion.button>
            ))}
          </div>
        )}

        {/* Action buttons on hover */}
        {!editing && (
          <div className={`flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 ${isUser ? "flex-row-reverse" : ""}`}>
            <button onClick={handleCopy} className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Copy">
              {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            {!isUser && onRegenerate && (
              <button onClick={onRegenerate} className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Regenerate">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            {isUser && onEdit && (
              <button onClick={() => setEditing(true)} className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors" title="Edit">
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {!isUser && (
              <>
                <button
                  onClick={() => handleFeedback("up")}
                  className={`rounded-md p-1 transition-colors ${feedback === "up" ? "text-accent" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
                  title="Good answer"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => handleFeedback("down")}
                  className={`rounded-md p-1 transition-colors ${feedback === "down" ? "text-destructive" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
                  title="Bad answer"
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChatMessage;
