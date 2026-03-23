import { motion } from "framer-motion";
import { Code2, Palette, Search, Banana, Zap, Globe, Swords, Music } from "lucide-react";

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  placeholder: string;
  gradient: string;
  color: string;
  mode: "preview" | "image" | "markdown" | "search" | "battle";
  supportsFileUpload?: boolean;
  supportsImageEdit?: boolean;
}

export const tools: Tool[] = [
  {
    id: "replit",
    name: "Replit",
    description: "Build full websites & web apps",
    icon: <Code2 className="h-6 w-6" />,
    placeholder: "Build a calculator app with a modern UI...",
    gradient: "from-orange-500/20 to-red-500/20",
    color: "text-orange-400",
    mode: "preview",
    supportsFileUpload: true,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    description: "Deep research & comprehensive analysis",
    icon: <Search className="h-6 w-6" />,
    placeholder: "Compare microservices vs monolithic architecture...",
    gradient: "from-blue-500/20 to-cyan-500/20",
    color: "text-blue-400",
    mode: "markdown",
  },
  {
    id: "nanobanana",
    name: "Nano Banana",
    description: "Generate & edit images from text prompts",
    icon: <Banana className="h-6 w-6" />,
    placeholder: "A futuristic city at sunset with flying cars...",
    gradient: "from-yellow-500/20 to-green-500/20",
    color: "text-yellow-400",
    mode: "image",
    supportsImageEdit: true,
  },
  {
    id: "grok",
    name: "Grok",
    description: "Quick, sharp analysis & insights",
    icon: <Zap className="h-6 w-6" />,
    placeholder: "Explain quantum computing in simple terms...",
    gradient: "from-violet-500/20 to-indigo-500/20",
    color: "text-violet-400",
    mode: "markdown",
  },
  {
    id: "torry",
    name: "Torry",
    description: "AI-powered web search & summarization",
    icon: <Globe className="h-6 w-6" />,
    placeholder: "Search for the latest AI news and trends...",
    gradient: "from-emerald-500/20 to-teal-500/20",
    color: "text-emerald-400",
    mode: "markdown",
  },
  {
    id: "arena",
    name: "Arena",
    description: "Compare AI models side by side",
    icon: <Swords className="h-6 w-6" />,
    placeholder: "Compare GPT-5 vs Gemini Pro on this task...",
    gradient: "from-amber-500/20 to-orange-500/20",
    color: "text-amber-400",
    mode: "battle",
  },
  {
    id: "lyrc",
    name: "Lyrc Studio",
    description: "Generate lyrics, poems & creative writing",
    icon: <Music className="h-6 w-6" />,
    placeholder: "Write a rap song about technology...",
    gradient: "from-cyan-500/20 to-blue-500/20",
    color: "text-cyan-400",
    mode: "markdown",
  },
];

interface ToolGridProps {
  onSelect: (tool: Tool) => void;
}

const ToolGrid = ({ onSelect }: ToolGridProps) => (
  <motion.div
    key="grid"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="flex-1 overflow-y-auto p-4"
  >
    <p className="text-center text-muted-foreground text-sm mb-6">
      Specialized AI tools — each designed for a specific task
    </p>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
      {tools.map((tool, i) => (
        <motion.button
          key={tool.id}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: i * 0.06, type: "spring", stiffness: 200 }}
          whileHover={{ scale: 1.05, y: -6, rotateX: 4, rotateY: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(tool)}
          className={`flex flex-col items-center gap-3 rounded-3xl glass-card p-5 text-center transition-all hover:shadow-lg hover:shadow-primary/10 bg-gradient-to-br ${tool.gradient}`}
          style={{ perspective: "800px", transformStyle: "preserve-3d" }}
        >
          <div
            className={`rounded-2xl glass p-3.5 ${tool.color}`}
            style={{ transform: "translateZ(15px)" }}
          >
            {tool.icon}
          </div>
          <div style={{ transform: "translateZ(8px)" }}>
            <h3 className="font-heading font-semibold text-foreground text-sm">{tool.name}</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{tool.description}</p>
          </div>
        </motion.button>
      ))}
    </div>
  </motion.div>
);

export default ToolGrid;
