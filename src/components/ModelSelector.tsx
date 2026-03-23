import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChevronDown, Sparkles, Zap, Brain } from "lucide-react";

interface AIModel {
  id: string;
  name: string;
  provider: string;
  model_id: string;
  description: string;
}

interface ModelSelectorProps {
  selectedModelId: string | null;
  onSelect: (model: AIModel) => void;
}

const providerIcon = (provider: string) => {
  switch (provider) {
    case "Google": return <Sparkles className="h-3.5 w-3.5 text-accent" />;
    case "OpenAI": return <Brain className="h-3.5 w-3.5 text-primary" />;
    default: return <Zap className="h-3.5 w-3.5" />;
  }
};

const ModelSelector = ({ selectedModelId, onSelect }: ModelSelectorProps) => {
  const [models, setModels] = useState<AIModel[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<AIModel | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("ai_models").select("*").eq("is_active", true).order("name");
      if (data) {
        setModels(data);
        const current = data.find((m) => m.id === selectedModelId) || data[0];
        if (current && !selected) { setSelected(current); onSelect(current); }
      }
    };
    load();
  }, []);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl glass px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
        {selected && providerIcon(selected.provider)}
        <span>{selected?.name || "Select model"}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-xl glass-card p-1 shadow-xl">
            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => { setSelected(model); onSelect(model); setOpen(false); }}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  selected?.id === model.id ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                }`}
              >
                {providerIcon(model.provider)}
                <div className="flex-1">
                  <div className="font-medium">{model.name}</div>
                  <div className="text-xs text-muted-foreground">{model.description}</div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ModelSelector;
