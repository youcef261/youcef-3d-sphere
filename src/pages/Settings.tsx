import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Loader2, Save, Moon, Sun, Bell, BellOff, Globe } from "lucide-react";
import { toast } from "sonner";

const Settings = () => {
  const { user, loading, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ username: "", avatar_url: "" });
  const [settings, setSettings] = useState({ theme: "dark", language: "en", notifications: true });
  const [subscription, setSubscription] = useState({ plan: "free", status: "active" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [profileRes, settingsRes, subRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
        supabase.from("user_settings").select("*").eq("user_id", user.id).single(),
        supabase.from("subscriptions").select("*").eq("user_id", user.id).eq("status", "active").single(),
      ]);
      if (profileRes.data) setProfile({ username: profileRes.data.username || "", avatar_url: profileRes.data.avatar_url || "" });
      if (settingsRes.data) setSettings({ theme: settingsRes.data.theme || "dark", language: settingsRes.data.language || "en", notifications: settingsRes.data.notifications ?? true });
      if (subRes.data) setSubscription({ plan: subRes.data.plan, status: subRes.data.status });
    };
    load();
  }, [user]);

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/auth" replace />;

  const handleSave = async () => {
    setSaving(true);
    await Promise.all([
      supabase.from("profiles").update({ username: profile.username, avatar_url: profile.avatar_url }).eq("user_id", user.id),
      supabase.from("user_settings").update(settings).eq("user_id", user.id),
    ]);
    setSaving(false);
    toast.success("Settings saved");
  };

  const planLabels: Record<string, string> = { free: "Free", pro: "Pro", enterprise: "Enterprise" };

  return (
    <div className="min-h-screen bg-background">
      <div className="mesh-gradient" />
      <header className="flex items-center gap-3 border-b border-border glass-strong px-4 py-3">
        <button onClick={() => navigate("/chat")} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-heading text-lg font-semibold text-foreground">Settings</h1>
      </header>

      <div className="mx-auto max-w-lg space-y-6 p-6">
        <section className="space-y-4 rounded-xl glass-card p-4">
          <h2 className="font-heading text-sm font-semibold text-foreground">Profile</h2>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Username</label>
              <input value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Email</label>
              <input value={user.email || ""} disabled className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground" />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl glass-card p-4">
          <h2 className="font-heading text-sm font-semibold text-foreground">Preferences</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-foreground">
              {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Theme
            </div>
            <button onClick={toggleTheme} className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground hover:bg-secondary transition-colors">
              {theme === "dark" ? "Dark" : "Light"}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-foreground">
              {settings.notifications ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
              Notifications
            </div>
            <button
              onClick={() => setSettings({ ...settings, notifications: !settings.notifications })}
              className={`h-6 w-11 rounded-full transition-colors ${settings.notifications ? "bg-primary" : "bg-muted"}`}
            >
              <div className={`h-5 w-5 rounded-full bg-foreground transition-transform ${settings.notifications ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
        </section>

        <section className="space-y-3 rounded-xl glass-card p-4">
          <h2 className="font-heading text-sm font-semibold text-foreground">Subscription</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Current Plan</span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{planLabels[subscription.plan] || subscription.plan}</span>
          </div>
        </section>

        <div className="flex gap-3">
          <button onClick={handleSave} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110 disabled:opacity-50">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </button>
          <button onClick={signOut} className="rounded-lg border border-destructive px-4 py-3 text-sm font-semibold text-destructive hover:bg-destructive/10">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
