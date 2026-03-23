import { useState, useRef, useCallback } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Moon, Sun, Send, Loader2, Upload, ImageIcon, X } from "lucide-react";
import { toast } from "sonner";

import ToolGrid, { type Tool } from "@/components/tools/ToolGrid";
import PreviewViewer from "@/components/tools/PreviewViewer";
import ImageViewer from "@/components/tools/ImageViewer";
import MarkdownViewer from "@/components/tools/MarkdownViewer";
import BattleViewer from "@/components/tools/BattleViewer";

const TOOLS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-tools`;

interface BattleResult {
  modelA: { name: string; response: string };
  modelB: { name: string; response: string };
}

const AITools = () => {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [images, setImages] = useState<Array<{ image_url: { url: string } }>>([]);
  const [imageText, setImageText] = useState("");
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [existingCode, setExistingCode] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setUploadedImage(ev.target?.result as string);
      reader.readAsDataURL(file);
      toast.success("Image uploaded for editing");
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setExistingCode(ev.target?.result as string);
        toast.success("File loaded for editing");
      };
      reader.readAsText(file);
    }
  };

  const handleRun = useCallback(async () => {
    if (!activeTool || !prompt.trim() || isStreaming) return;

    setResult("");
    setImages([]);
    setImageText("");
    setBattleResult(null);
    setIsStreaming(true);

    try {
      const body: any = { tool: activeTool.id, prompt: prompt.trim() };

      // Image edit mode
      if (activeTool.supportsImageEdit && uploadedImage) {
        body.tool = "nanobanana_edit";
        body.imageData = uploadedImage;
      }

      // Code edit mode
      if (existingCode && (activeTool.id === "replit" || activeTool.id === "lovable")) {
        body.existingCode = existingCode;
      }

      const resp = await fetch(TOOLS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify(body),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: "Connection failed" }));
        throw new Error(err.error || `HTTP ${resp.status}`);
      }

      // Image mode
      if (activeTool.mode === "image" || (activeTool.supportsImageEdit && uploadedImage)) {
        const data = await resp.json();
        if (data.images && data.images.length > 0) {
          setImages(data.images);
          setImageText(data.text || "");
        } else {
          toast.error("No image was generated. Try a different prompt.");
        }
        setIsStreaming(false);
        setUploadedImage(null);
        return;
      }

      // Battle mode
      if (activeTool.mode === "battle") {
        const data = await resp.json();
        setBattleResult(data);
        setIsStreaming(false);
        return;
      }

      // Streaming mode
      if (!resp.body) throw new Error("No stream body");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              accumulated += content;
              setResult(accumulated);
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      // After preview tools finish, save the code for iterative editing
      if ((activeTool.id === "replit" || activeTool.id === "lovable") && accumulated) {
        const match = accumulated.match(/```html\s*\n([\s\S]*?)```/);
        if (match) setExistingCode(match[1].trim());
      }
    } catch (e: any) {
      toast.error(e.message || "Something went wrong");
    } finally {
      setIsStreaming(false);
    }
  }, [activeTool, prompt, isStreaming, uploadedImage, existingCode]);

  const handleClear = () => {
    setResult("");
    setImages([]);
    setImageText("");
    setBattleResult(null);
    setPrompt("");
    setUploadedImage(null);
    setExistingCode(null);
  };

  const handleSelectTool = (tool: Tool) => {
    setActiveTool(tool);
    handleClear();
  };

  const handleContinueEdit = (code: string) => {
    setExistingCode(code);
    setPrompt("");
    setResult("");
    textareaRef.current?.focus();
    toast.success("Ready to edit — describe your changes");
  };

  if (loading) return null;
  if (!user) return <Navigate to="/auth" />;

  const hasResult = result || images.length > 0 || battleResult;

  return (
    <div className="flex h-[100dvh] flex-col bg-background overflow-hidden">
      <header className="flex items-center justify-between px-4 py-3 glass-card border-b border-border/30">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => activeTool ? (handleClear(), setActiveTool(null)) : navigate("/chat")}
            className="rounded-xl glass p-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="h-7 w-7 rounded-lg" />
            <h1 className="text-lg font-bold text-foreground">
              {activeTool ? activeTool.name : "AI Tools"}
            </h1>
          </div>
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={toggleTheme} className="rounded-xl glass p-2 text-muted-foreground hover:text-foreground transition-colors">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.button>
      </header>

      <AnimatePresence mode="wait">
        {!activeTool ? (
          <ToolGrid key="grid" onSelect={handleSelectTool} />
        ) : (
          <motion.div key="tool" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="flex flex-1 flex-col overflow-hidden">
            {/* Result Area */}
            {!hasResult && !isStreaming ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 p-4">
                <motion.div
                  className={`rounded-2xl glass p-5 ${activeTool.color}`}
                  animate={{ rotateY: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  style={{ perspective: "800px", transformStyle: "preserve-3d" }}
                >
                  {activeTool.icon}
                </motion.div>
                <h2 className="text-xl font-bold text-foreground">{activeTool.name}</h2>
                <p className="text-sm text-muted-foreground max-w-xs">{activeTool.description}</p>
                {existingCode && (
                  <span className="text-xs text-primary bg-primary/10 rounded-lg px-3 py-1">
                    Editing mode — describe your changes
                  </span>
                )}
              </div>
            ) : activeTool.mode === "battle" && battleResult ? (
              <BattleViewer battle={battleResult} isLoading={isStreaming} onClear={handleClear} />
            ) : activeTool.mode === "image" && images.length > 0 ? (
              <ImageViewer images={images} text={imageText} onClear={handleClear} />
            ) : activeTool.mode === "preview" ? (
              <PreviewViewer result={result} isStreaming={isStreaming} onClear={handleClear} onContinueEdit={handleContinueEdit} />
            ) : activeTool.mode === "battle" && isStreaming ? (
              <BattleViewer battle={{ modelA: { name: "", response: "" }, modelB: { name: "", response: "" } }} isLoading={true} onClear={handleClear} />
            ) : (
              <MarkdownViewer result={result} isStreaming={isStreaming} onClear={handleClear} />
            )}

            {/* Input Area */}
            <div className="p-4 glass-card border-t border-border/30">
              {/* Upload indicators */}
              {(uploadedImage || existingCode) && (
                <div className="flex items-center gap-2 mb-2 max-w-2xl mx-auto">
                  {uploadedImage && (
                    <div className="flex items-center gap-2 rounded-lg glass px-2 py-1 text-xs text-foreground">
                      <img src={uploadedImage} alt="Upload" className="h-6 w-6 rounded object-cover" />
                      <span>Image loaded</span>
                      <button onClick={() => setUploadedImage(null)} className="text-muted-foreground hover:text-foreground"><X className="h-3 w-3" /></button>
                    </div>
                  )}
                  {existingCode && (
                    <div className="flex items-center gap-2 rounded-lg glass px-2 py-1 text-xs text-primary">
                      <span>📝 Editing existing code</span>
                      <button onClick={() => setExistingCode(null)} className="text-muted-foreground hover:text-foreground"><X className="h-3 w-3" /></button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-end gap-2 max-w-2xl mx-auto">
                {/* Upload buttons */}
                {(activeTool.supportsFileUpload || activeTool.supportsImageEdit) && (
                  <div className="flex gap-1">
                    {activeTool.supportsImageEdit && (
                      <>
                        <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                        <motion.button whileTap={{ scale: 0.9 }} onClick={() => imageInputRef.current?.click()} className="flex h-11 w-11 items-center justify-center rounded-xl glass text-muted-foreground hover:text-foreground">
                          <ImageIcon className="h-5 w-5" />
                        </motion.button>
                      </>
                    )}
                    {activeTool.supportsFileUpload && (
                      <>
                        <input ref={fileInputRef} type="file" accept=".html,.css,.js,.txt,.json" className="hidden" onChange={handleFileUpload} />
                        <motion.button whileTap={{ scale: 0.9 }} onClick={() => fileInputRef.current?.click()} className="flex h-11 w-11 items-center justify-center rounded-xl glass text-muted-foreground hover:text-foreground">
                          <Upload className="h-5 w-5" />
                        </motion.button>
                      </>
                    )}
                  </div>
                )}

                <div className="flex-1 glass rounded-2xl overflow-hidden">
                  <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(e) => {
                      setPrompt(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleRun();
                      }
                    }}
                    placeholder={existingCode ? "Describe the changes you want..." : uploadedImage ? "Describe how to edit the image..." : activeTool.placeholder}
                    rows={1}
                    className="w-full resize-none bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRun}
                  disabled={!prompt.trim() || isStreaming}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all ${
                    prompt.trim() && !isStreaming
                      ? `bg-gradient-to-r ${activeTool.gradient} text-foreground shadow-lg`
                      : "glass text-muted-foreground"
                  }`}
                >
                  {isStreaming ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AITools;
