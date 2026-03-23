import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Persona {
  id: string;
  name: string;
  description: string | null;
  system_prompt: string;
  icon: string;
}

interface PersonaSelectorProps {
  selectedPersonaId: string | null;
  onSelect: (persona: Persona) => void;
}

const PersonaSelector = ({ selectedPersonaId, onSelect }: PersonaSelectorProps) => {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase.from("personas").select("*").eq("is_active", true).then(({ data }) => {
      if (data) setPersonas(data as Persona[]);
    });
  }, []);

  const selected = personas.find((p) => p.id === selectedPersonaId) || personas[0];

  if (!personas.length) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl border border-border glass px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-secondary"
      >
        <span className="text-lg">{selected?.icon || "🤖"}</span>
        <span className="hidden md:inline max-w-[100px] truncate">{selected?.name || "Persona"}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-xl glass-card p-2 shadow-xl">
            <p className="px-2 py-1 text-xs font-medium text-muted-foreground">Choose a persona</p>
            {personas.map((p) => (
              <button
                key={p.id}
                onClick={() => { onSelect(p); setOpen(false); }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  selectedPersonaId === p.id ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                }`}
              >
                <span className="text-xl">{p.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{p.description}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default PersonaSelector;
