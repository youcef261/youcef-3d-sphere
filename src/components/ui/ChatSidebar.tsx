import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MessageSquare, Trash2, Settings, BarChart3, Shield, Menu, X, Search, Wand2, Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface Chat {
  id: string;
  title: string;
  created_at: string;
}

interface ChatSidebarProps {
  userId: string;
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onNavigate: (page: string) => void;
  isAdmin?: boolean;
}

const ChatSidebar = ({ userId, activeChatId, onSelectChat, onNewChat, onNavigate, isAdmin }: ChatSidebarProps) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const isMobile = useIsMobile();

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("chats")
        .select("id, title, created_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });
      if (data) setChats(data);
    };
    load();
  }, [userId, activeChatId]);

  const deleteChat = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await supabase.from("chats").delete().eq("id", id);
    setChats((prev) => prev.filter((c) => c.id !== id));
    if (activeChatId === id) onNewChat();
  };

  const handleSelect = (id: string) => {
    onSelectChat(id);
    if (isMobile) setOpen(false);
  };

  const handleNav = (page: string) => {
    onNavigate(page);
    if (isMobile) setOpen(false);
  };

  const filtered = filter
    ? chats.filter((c) => c.title?.toLowerCase().includes(filter.toLowerCase()))
    : chats;

  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);

  const groups: { label: string; items: Chat[] }[] = [];
  const todayItems = filtered.filter((c) => new Date(c.created_at).toDateString() === today.toDateString());
  const yesterdayItems = filtered.filter((c) => new Date(c.created_at).toDateString() === yesterday.toDateString());
  const weekItems = filtered.filter((c) => {
    const d = new Date(c.created_at);
    return d > weekAgo && d.toDateString() !== today.toDateString() && d.toDateString() !== yesterday.toDateString();
  });
  const olderItems = filtered.filter((c) => new Date(c.created_at) <= weekAgo);

  if (todayItems.length) groups.push({ label: "Today", items: todayItems });
  if (yesterdayItems.length) groups.push({ label: "Yesterday", items: yesterdayItems });
  if (weekItems.length) groups.push({ label: "Last 7 Days", items: weekItems });
  if (olderItems.length) groups.push({ label: "Older", items: olderItems });

  const navItems = [
    { icon: <Wand2 className="h-4 w-4" />, label: "AI Tools", page: "ai-tools" },
    { icon: <Settings className="h-4 w-4" />, label: "Settings", page: "settings" },
    { icon: <BarChart3 className="h-4 w-4" />, label: "Usage", page: "usage" },
    { icon: <Info className="h-4 w-4" />, label: "About", page: "about" },
  ];

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col glass-strong border-r border-border/50">
      <div className="p-3 space-y-2">
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNewChat}
            className="flex flex-1 items-center gap-2 rounded-2xl bg-primary/10 px-3 py-2.5 text-sm font-medium text-primary hover:bg-primary/20 transition-all hover:shadow-md hover:shadow-primary/10"
          >
            <Plus className="h-4 w-4" />
            New Chat
          </motion.button>
          {isMobile && (
            <button onClick={() => setOpen(false)} className="rounded-xl p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-xl border border-border/50 bg-background/30 pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 backdrop-blur-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-3 scrollbar-hide">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((chat) => (
                <motion.button
                  key={chat.id}
                  whileHover={{ x: 3, scale: 1.01 }}
                  onClick={() => handleSelect(chat.id)}
                  className={`group flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-all ${
                    activeChatId === chat.id
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-sm shadow-primary/5"
                      : "text-muted-foreground hover:bg-secondary/30 hover:text-foreground"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span className="flex-1 truncate">{chat.title}</span>
                  <button
                    onClick={(e) => deleteChat(chat.id, e)}
                    className="hidden rounded p-0.5 text-muted-foreground hover:text-destructive group-hover:block"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border/30 p-2 space-y-0.5">
        {navItems.map((item) => (
          <button
            key={item.page}
            onClick={() => handleNav(item.page)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/30 hover:text-foreground transition-all"
          >
            {item.icon}
            {item.label}
          </button>
        ))}
        {isAdmin && (
          <button onClick={() => handleNav("admin")} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/30 hover:text-foreground transition-all">
            <Shield className="h-4 w-4" />
            Admin Panel
          </button>
        )}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen(true)}
          className="fixed top-3 left-3 z-50 rounded-2xl glass-card p-2.5 text-muted-foreground shadow-lg hover:text-foreground"
        >
          <Menu className="h-5 w-5" />
        </motion.button>
        <AnimatePresence>
          {open && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-background/60 backdrop-blur-md"
                onClick={() => setOpen(false)}
              />
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed inset-y-0 left-0 z-50"
              >
                {sidebarContent}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  return sidebarContent;
};

export default ChatSidebar;
