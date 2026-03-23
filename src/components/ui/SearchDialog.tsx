import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MessageSquare, Clock } from "lucide-react";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onSelectChat: (chatId: string) => void;
}

interface SearchResult {
  id: string;
  chat_id: string;
  content: string;
  role: string;
  created_at: string;
  chat_title?: string;
}

const SearchDialog = ({ open, onOpenChange, userId, onSelectChat }: SearchDialogProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) { setQuery(""); setResults([]); }
  }, [open]);

  useEffect(() => {
    if (!query.trim() || query.length < 2) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      const { data } = await supabase
        .from("messages")
        .select("id, chat_id, content, role, created_at")
        .eq("user_id", userId)
        .ilike("content", `%${query}%`)
        .order("created_at", { ascending: false })
        .limit(20);

      if (data) {
        const chatIds = [...new Set(data.map((m) => m.chat_id).filter(Boolean))];
        const { data: chats } = await supabase
          .from("chats")
          .select("id, title")
          .in("id", chatIds as string[]);
        const chatMap = new Map(chats?.map((c) => [c.id, c.title]) || []);
        setResults(data.map((m) => ({
          ...m, chat_id: m.chat_id || "",
          chat_title: m.chat_id ? chatMap.get(m.chat_id) || "Chat" : "Chat",
        })));
      }
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, userId]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={() => onOpenChange(false)}>
        <div className="fixed inset-0 bg-background/60 backdrop-blur-sm" />
        <motion.div initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.95 }} transition={{ duration: 0.2 }} className="relative z-10 w-full max-w-xl glass-card rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Search className="h-5 w-5 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your chats..." autoFocus className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none" />
            <kbd className="hidden sm:inline-flex rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground">ESC</kbd>
            <button onClick={() => onOpenChange(false)} className="rounded-lg p-1 text-muted-foreground hover:text-foreground sm:hidden"><X className="h-4 w-4" /></button>
          </div>
          <div className="max-h-[50vh] overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-8"><div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>
            ) : results.length > 0 ? (
              <div className="p-2 space-y-1">
                {results.map((r) => (
                  <button key={r.id} onClick={() => r.chat_id && onSelectChat(r.chat_id)} className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary/50">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-primary font-medium truncate">{r.chat_title}</div>
                      <div className="text-sm text-foreground line-clamp-2 mt-0.5">{highlightMatch(r.content, query)}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 text-[10px] text-muted-foreground mt-0.5">
                      <Clock className="h-3 w-3" />
                      {new Date(r.created_at).toLocaleDateString("en")}
                    </div>
                  </button>
                ))}
              </div>
            ) : query.length >= 2 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">No results found</div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">Type to search chats...</div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text.slice(0, 120);
  const start = Math.max(0, idx - 40);
  const end = Math.min(text.length, idx + query.length + 40);
  const snippet = text.slice(start, end);
  const parts = snippet.split(new RegExp(`(${query})`, "gi"));
  return (
    <>
      {start > 0 && "..."}
      {parts.map((part, i) => part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="bg-primary/30 text-primary font-medium rounded px-0.5">{part}</span>
      ) : part)}
      {end < text.length && "..."}
    </>
  );
}

export default SearchDialog;
