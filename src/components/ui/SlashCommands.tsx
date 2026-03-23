import { useEffect, useState } from "react";

interface Command {
  name: string;
  icon: string;
  description: string;
  prompt: string;
}

const commands: Command[] = [
  { name: "summarize", icon: "📋", description: "Summarize text", prompt: "Summarize the following text concisely: " },
  { name: "translate", icon: "🌐", description: "Translate text", prompt: "Translate the following text: " },
  { name: "explain", icon: "💡", description: "Detailed explanation", prompt: "Explain in detail: " },
  { name: "code", icon: "💻", description: "Write code", prompt: "Write code for: " },
  { name: "fix", icon: "🔧", description: "Fix a bug", prompt: "Help me fix this error: " },
  { name: "email", icon: "📧", description: "Write an email", prompt: "Write an email about: " },
  { name: "plan", icon: "🎯", description: "Action plan", prompt: "Create an action plan for: " },
  { name: "analyze", icon: "📊", description: "Analyze data", prompt: "Analyze the following data: " },
];

interface SlashCommandsProps {
  input: string;
  onSelect: (prompt: string) => void;
  visible: boolean;
}

const SlashCommands = ({ input, onSelect, visible }: SlashCommandsProps) => {
  const [filtered, setFiltered] = useState<Command[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!visible || !input.startsWith("/")) { setFiltered([]); return; }
    const query = input.slice(1).toLowerCase();
    setFiltered(commands.filter((c) => c.name.startsWith(query) || c.description.toLowerCase().includes(query)));
    setSelectedIndex(0);
  }, [input, visible]);

  if (!filtered.length) return null;

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 rounded-xl border border-border glass-card p-1.5 shadow-xl">
      {filtered.map((cmd, i) => (
        <button
          key={cmd.name}
          onClick={() => onSelect(cmd.prompt)}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
            i === selectedIndex ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
          }`}
        >
          <span className="text-lg">{cmd.icon}</span>
          <div className="flex-1">
            <span className="font-medium">/{cmd.name}</span>
            <span className="ml-2 text-muted-foreground">{cmd.description}</span>
          </div>
        </button>
      ))}
    </div>
  );
};

export default SlashCommands;
