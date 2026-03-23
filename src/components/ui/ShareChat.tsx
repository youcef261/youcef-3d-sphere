import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Share2, Copy, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ShareChatProps {
  chatId: string;
  userId: string;
}

const ShareChat = ({ chatId, userId }: ShareChatProps) => {
  const [loading, setLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    setLoading(true);
    const { data: existing } = await supabase.from("shared_chats").select("share_token").eq("chat_id", chatId).eq("user_id", userId).maybeSingle();
    if (existing) { setShareUrl(`${window.location.origin}/shared/${existing.share_token}`); setLoading(false); return; }
    const { data, error } = await supabase.from("shared_chats").insert({ chat_id: chatId, user_id: userId }).select("share_token").single();
    if (error) { toast.error("Failed to create share link"); }
    else if (data) { setShareUrl(`${window.location.origin}/shared/${data.share_token}`); toast.success("Share link created"); }
    setLoading(false);
  };

  const handleCopy = () => {
    if (shareUrl) { navigator.clipboard.writeText(shareUrl); setCopied(true); toast.success("Link copied"); setTimeout(() => setCopied(false), 2000); }
  };

  if (shareUrl) {
    return (
      <button onClick={handleCopy} className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Copy share link">
        {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button onClick={handleShare} disabled={loading} className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Share chat">
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
    </button>
  );
};

export default ShareChat;
