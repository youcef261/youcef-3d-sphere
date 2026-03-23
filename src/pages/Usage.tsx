import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Loader2, MessageSquare, Zap, Calendar } from "lucide-react";

const Usage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalChats: 0, totalMessages: 0, totalTokens: 0 });
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [chatsRes, msgsRes, logsRes] = await Promise.all([
        supabase.from("chats").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("messages").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("usage_logs").select("*, ai_models(name)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
      ]);
      setStats({ totalChats: chatsRes.count || 0, totalMessages: msgsRes.count || 0, totalTokens: 0 });
      if (logsRes.data) {
        setRecentLogs(logsRes.data);
        const total = logsRes.data.reduce((sum, l) => sum + (l.tokens_used || 0), 0);
        setStats((prev) => ({ ...prev, totalTokens: total }));
      }
    };
    load();
  }, [user]);

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-screen bg-background">
      <div className="mesh-gradient" />
      <header className="flex items-center gap-3 border-b border-border glass-strong px-4 py-3">
        <button onClick={() => navigate("/chat")} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-heading text-lg font-semibold text-foreground">Usage</h1>
      </header>

      <div className="mx-auto max-w-lg space-y-6 p-6">
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: MessageSquare, label: "Chats", value: stats.totalChats, color: "text-primary" },
            { icon: Zap, label: "Messages", value: stats.totalMessages, color: "text-accent" },
            { icon: Calendar, label: "Tokens", value: stats.totalTokens, color: "text-primary" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="rounded-xl glass-card p-4 text-center">
              <Icon className={`mx-auto mb-2 h-5 w-5 ${color}`} />
              <div className="text-lg font-bold text-foreground">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        <section className="rounded-xl glass-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold text-foreground">Recent Usage</h2>
          {recentLogs.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-4">No usage logs yet</p>
          ) : (
            <div className="space-y-2">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between rounded-lg bg-secondary/30 px-3 py-2">
                  <div>
                    <div className="text-sm text-foreground">{(log as any).ai_models?.name || "Model"}</div>
                    <div className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleDateString("en")}</div>
                  </div>
                  <span className="text-xs text-muted-foreground">{log.tokens_used} tokens</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Usage;
