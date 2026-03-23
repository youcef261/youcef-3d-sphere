import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Loader2, Users, MessageSquare, Cpu, CreditCard } from "lucide-react";

const Admin = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [stats, setStats] = useState({ users: 0, chats: 0, messages: 0, subs: 0 });
  const [models, setModels] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const check = async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
      const admin = !!(data && data.length > 0);
      setIsAdmin(admin);
      if (!admin) return;
      const [modelsRes] = await Promise.all([supabase.from("ai_models").select("*").order("name")]);
      if (modelsRes.data) setModels(modelsRes.data);
    };
    check();
  }, [user]);

  if (loading || isAdmin === null) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/chat" replace />;

  return (
    <div className="min-h-screen bg-background">
      <div className="mesh-gradient" />
      <header className="flex items-center gap-3 border-b border-border glass-strong px-4 py-3">
        <button onClick={() => navigate("/chat")} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-heading text-lg font-semibold text-foreground">Admin Panel</h1>
      </header>

      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: Users, label: "Users", value: stats.users, color: "text-primary" },
            { icon: MessageSquare, label: "Chats", value: stats.chats, color: "text-accent" },
            { icon: Cpu, label: "Models", value: models.length, color: "text-primary" },
            { icon: CreditCard, label: "Subs", value: stats.subs, color: "text-accent" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="rounded-xl glass-card p-4 text-center">
              <Icon className={`mx-auto mb-2 h-5 w-5 ${color}`} />
              <div className="text-lg font-bold text-foreground">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        <section className="rounded-xl glass-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold text-foreground">AI Models</h2>
          <div className="space-y-2">
            {models.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-lg bg-secondary/30 px-3 py-2">
                <div>
                  <div className="text-sm font-medium text-foreground">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.provider} • {m.model_id}</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${m.is_active ? "bg-online/20 text-online" : "bg-destructive/20 text-destructive"}`}>
                  {m.is_active ? "Active" : "Disabled"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Admin;
