import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ChatMessage from "@/components/ChatMessage";
import { Loader2 } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const SharedChat = () => {
  const { token } = useParams<{ token: string }>();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      const { data: shared } = await supabase.from("shared_chats").select("chat_id").eq("share_token", token).maybeSingle();
      if (!shared) { setError("Chat not found or has been deleted"); setLoading(false); return; }
      const { data: chat } = await supabase.from("chats").select("title").eq("id", shared.chat_id).maybeSingle();
      if (chat) setTitle(chat.title || "Shared Chat");
      const { data: msgs } = await supabase.from("messages").select("role, content").eq("chat_id", shared.chat_id).order("created_at", { ascending: true });
      if (msgs) setMessages(msgs.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })));
      setLoading(false);
    };
    load();
  }, [token]);

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">{error}</p>
          <a href="/" className="mt-4 inline-block text-primary hover:underline">Back to home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mesh-gradient" />
      <header className="border-b border-border glass-strong px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <img src="/logo.png" alt="Logo" className="h-8 w-8 rounded-lg" />
          <div>
            <h1 className="font-heading text-sm font-semibold text-foreground">{title}</h1>
            <p className="text-xs text-muted-foreground">Shared chat</p>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        {messages.map((msg, i) => <ChatMessage key={i} role={msg.role} content={msg.content} index={i} />)}
      </div>
    </div>
  );
};

export default SharedChat;
