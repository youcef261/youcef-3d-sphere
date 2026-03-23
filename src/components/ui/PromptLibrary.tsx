import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, X } from "lucide-react";

interface Template {
  id: string;
  title: string;
  description: string | null;
  prompt: string;
  category: string;
  icon: string;
}

interface PromptLibraryProps {
  onSelect: (prompt: string) => void;
}

const categories: Record<string, string> = {
  writing: "✍️ Writing",
  coding: "💻 Coding",
  translation: "🌐 Translation",
  analysis: "📊 Analysis",
  planning: "🎯 Planning",
  general: "📝 General",
};

const PromptLibrary = ({ onSelect }: PromptLibraryProps) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    supabase.from("prompt_templates").select("*").eq("is_active", true).then(({ data }) => {
      if (data) setTemplates(data as Template[]);
    });
  }, [open]);

  const filtered = filter ? templates.filter((t) => t.category === filter) : templates;
  const uniqueCategories = [...new Set(templates.map((t) => t.category))];

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Prompt Library">
        <BookOpen className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl glass-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h2 className="font-heading text-lg font-semibold text-foreground">📚 Prompt Library</h2>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex gap-2 overflow-x-auto p-3 pb-0">
              <button onClick={() => setFilter(null)} className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${!filter ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>All</button>
              {uniqueCategories.map((cat) => (
                <button key={cat} onClick={() => setFilter(cat)} className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${filter === cat ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>{categories[cat] || cat}</button>
              ))}
            </div>
            <div className="max-h-80 overflow-y-auto p-3 space-y-2">
              {filtered.map((t) => (
                <button key={t.id} onClick={() => { onSelect(t.prompt); setOpen(false); }} className="flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:bg-secondary">
                  <span className="text-2xl">{t.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{t.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{t.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PromptLibrary;
