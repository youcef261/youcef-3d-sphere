import { motion } from "framer-motion";
import { Copy, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { useState } from "react";

interface BattleResult {
  modelA: { name: string; response: string };
  modelB: { name: string; response: string };
}

interface BattleViewerProps {
  battle: BattleResult;
  isLoading: boolean;
  onClear: () => void;
}

const BattleViewer = ({ battle, isLoading, onClear }: BattleViewerProps) => {
  const [winner, setWinner] = useState<"A" | "B" | null>(null);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Models are battling...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-400" /> AI Battle
        </h3>
        <button onClick={onClear} className="rounded-lg glass px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {[
          { key: "A" as const, data: battle.modelA, gradient: "from-blue-500/10 to-cyan-500/10", border: "border-blue-500/30" },
          { key: "B" as const, data: battle.modelB, gradient: "from-purple-500/10 to-pink-500/10", border: "border-purple-500/30" },
        ].map(({ key, data, gradient, border }) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-card rounded-2xl p-4 bg-gradient-to-br ${gradient} ${winner === key ? `ring-2 ring-amber-400 ${border}` : ""}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-foreground">
                Model {key}: {data.name}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => { navigator.clipboard.writeText(data.response); toast.success("Copied!"); }}
                  className="rounded-lg px-2 py-1 text-[10px] glass text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  onClick={() => setWinner(key)}
                  className={`rounded-lg px-2 py-1 text-[10px] font-medium transition-colors ${
                    winner === key ? "bg-amber-400/20 text-amber-400" : "glass text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Trophy className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none text-xs">
              <ReactMarkdown>{data.response}</ReactMarkdown>
            </div>
          </motion.div>
        ))}
      </div>

      {winner && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-center">
          <p className="text-sm text-amber-400 font-semibold">
            🏆 Model {winner} ({winner === "A" ? battle.modelA.name : battle.modelB.name}) wins!
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default BattleViewer;
