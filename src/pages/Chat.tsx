import { useState, useEffect, useRef, useCallback } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { supabase } from "@/integrations/supabase/client";
import { streamChat, type Msg } from "@/lib/chat-stream";
import { motion, AnimatePresence } from "framer-motion";
import ChatMessage from "@/components/ChatMessage";
import TypingIndicator from "@/components/TypingIndicator";
import ChatSidebar from "@/components/ChatSidebar";
import ModelSelector from "@/components/ModelSelector";
import PersonaSelector from "@/components/PersonaSelector";
import PromptLibrary from "@/components/PromptLibrary";
import SlashCommands from "@/components/SlashCommands";
import ShareChat from "@/components/ShareChat";
import ArtifactViewer, { type Artifact } from "@/components/ArtifactViewer";
import SearchDialog from "@/components/SearchDialog";
import ChatTabs, { type ChatTab } from "@/components/ChatTabs";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Send, LogOut, Loader2, Paperclip, Search, Moon, Sun, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Persona {
  id: string;
  name: string;
  description: string | null;
  system_prompt: string;
  icon: string;
}

const Chat = () => {
  const { user, loading, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [tabs, setTabs] = useState<ChatTab[]>([{ id: "tab-1", title: "New Chat", chatId: null }]);
  const [activeTabId, setActiveTabId] = useState("tab-1");
  const [tabMessages, setTabMessages] = useState<Record<string, Msg[]>>({});
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [selectedModel, setSelectedModel] = useState<{ id: string; model_id: string } | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  let tabCounter = useRef(1);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const chatId = activeTab?.chatId || null;
  const messages = tabMessages[activeTabId] || [];

  const setMessages = (updater: Msg[] | ((prev: Msg[]) => Msg[])) => {
    setTabMessages((prev) => ({
      ...prev,
      [activeTabId]: typeof updater === "function" ? updater(prev[activeTabId] || []) : updater,
    }));
  };

  const setChatId = (id: string | null) => {
    setTabs((prev) => prev.map((t) => (t.id === activeTabId ? { ...t, chatId: id } : t)));
  };

  const updateTabTitle = (tabId: string, title: string) => {
    setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, title } : t)));
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").then(({ data }) => {
      setIsAdmin(!!(data && data.length > 0));
    });
  }, [user]);

  useEffect(() => {
    if (!user || !chatId) {
      setMessages([]);
      setLoadingMsgs(false);
      return;
    }
    const load = async () => {
      setLoadingMsgs(true);
      const { data: msgData } = await supabase
        .from("messages")
        .select("*")
        .eq("chat_id", chatId)
        .order("created_at", { ascending: true });
      if (msgData) {
        setMessages(msgData.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })));
      }
      const { data: chatData } = await supabase.from("chats").select("title").eq("id", chatId).single();
      if (chatData?.title) {
        updateTabTitle(activeTabId, chatData.title);
      }
      setLoadingMsgs(false);
    };
    load();
  }, [user, chatId, activeTabId]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="mesh-gradient" />
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </motion.div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  const createChat = async () => {
    const { data } = await supabase
      .from("chats")
      .insert({ user_id: user.id, title: "New Chat", model_id: selectedModel?.id, persona_id: selectedPersona?.id })
      .select()
      .single();
    if (data) {
      setChatId(data.id);
      setMessages([]);
    }
    return data?.id;
  };

  const handleNewChat = () => {
    tabCounter.current += 1;
    const newTab: ChatTab = { id: `tab-${tabCounter.current}`, title: "New Chat", chatId: null };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setTabMessages((prev) => ({ ...prev, [newTab.id]: [] }));
  };

  const handleNewTab = () => handleNewChat();

  const handleCloseTab = (tabId: string) => {
    const remaining = tabs.filter((t) => t.id !== tabId);
    if (remaining.length === 0) {
      const newTab: ChatTab = { id: `tab-new`, title: "New Chat", chatId: null };
      setTabs([newTab]);
      setActiveTabId(newTab.id);
      return;
    }
    if (activeTabId === tabId) {
      const idx = tabs.findIndex((t) => t.id === tabId);
      setActiveTabId(remaining[Math.min(idx, remaining.length - 1)].id);
    }
    setTabs(remaining);
    setTabMessages((prev) => { const n = { ...prev }; delete n[tabId]; return n; });
  };

  const handleSelectChatFromSidebar = (id: string) => {
    const existingTab = tabs.find((t) => t.chatId === id);
    if (existingTab) {
      setActiveTabId(existingTab.id);
      return;
    }
    if (!chatId && messages.length === 0) {
      setChatId(id);
    } else {
      tabCounter.current += 1;
      const newTab: ChatTab = { id: `tab-${tabCounter.current}`, title: "...", chatId: id };
      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newTab.id);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text || isStreaming) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    let currentChatId = chatId;
    if (!currentChatId) {
      currentChatId = (await createChat()) || null;
      if (!currentChatId) return;
    }

    const userMsg: Msg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);

    await supabase.from("messages").insert({
      user_id: user.id, role: "user", content: text,
      chat_id: currentChatId, conversation_id: currentChatId,
    });

    if (messages.length === 0) {
      const title = text.slice(0, 50) + (text.length > 50 ? "..." : "");
      await supabase.from("chats").update({ title }).eq("id", currentChatId);
      updateTabTitle(activeTabId, title);
    }

    let assistantSoFar = "";
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      await streamChat({
        messages: [...messages, userMsg],
        model: selectedModel?.model_id,
        persona: selectedPersona?.system_prompt,
        onDelta: (chunk) => upsertAssistant(chunk),
        onDone: async () => {
          setIsStreaming(false);
          if (assistantSoFar) {
            await supabase.from("messages").insert({
              user_id: user.id, role: "assistant", content: assistantSoFar,
              chat_id: currentChatId!, conversation_id: currentChatId!,
            });
          }
        },
      });
    } catch (e: any) {
      setIsStreaming(false);
      toast.error(e.message || "An error occurred");
    }
  };

  const handleSend = () => sendMessage(input.trim());

  const handleRegenerate = async (index: number) => {
    if (isStreaming) return;
    const userMessages = messages.slice(0, index).filter((m) => m.role === "user");
    if (!userMessages.length) return;
    setMessages((prev) => prev.slice(0, index));
    
    setIsStreaming(true);
    let assistantSoFar = "";
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      await streamChat({
        messages: messages.slice(0, index),
        model: selectedModel?.model_id,
        persona: selectedPersona?.system_prompt,
        onDelta: (chunk) => upsertAssistant(chunk),
        onDone: async () => {
          setIsStreaming(false);
          if (assistantSoFar && chatId) {
            await supabase.from("messages").insert({
              user_id: user.id, role: "assistant", content: assistantSoFar,
              chat_id: chatId, conversation_id: chatId,
            });
          }
        },
      });
    } catch (e: any) {
      setIsStreaming(false);
      toast.error(e.message || "An error occurred");
    }
  };

  const handleEditMessage = (index: number, newContent: string) => {
    setMessages((prev) => prev.slice(0, index));
    sendMessage(newContent);
  };

  const handleSlashCommand = (prompt: string) => {
    setInput(prompt);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = `${user.id}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("chat-files").upload(path, file);
    if (error) { toast.error("File upload failed"); return; }
    const { data: urlData } = supabase.storage.from("chat-files").getPublicUrl(path);
    const isImage = file.type.startsWith("image/");
    const content = isImage ? `![${file.name}](${urlData.publicUrl})` : `[📎 ${file.name}](${urlData.publicUrl})`;
    setInput((prev) => prev + " " + content);
    toast.success("File uploaded");
  };

  const chatPanel = (
    <div className="flex flex-1 flex-col min-w-0 min-h-0">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border/30 glass-strong px-4 py-3">
        <div className="flex items-center gap-3 ml-10 md:ml-0">
          <motion.div className="relative" whileHover={{ scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }}>
            <div className="absolute -inset-1 rounded-xl bg-primary/20 blur-md animate-sphere-pulse" />
            <img src="/logo.png" alt="Logo" className="relative h-9 w-9 rounded-xl shadow-md" />
          </motion.div>
          <div>
            <h1 className="font-heading text-sm font-semibold text-iridescent flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> AI Assistant
            </h1>
            <div className="flex items-center gap-1.5">
              <motion.div
                className="h-2 w-2 rounded-full bg-online"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-xs text-online">Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSearchOpen(true)}
            className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Search (Ctrl+K)"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            onClick={toggleTheme}
            className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <PersonaSelector
            selectedPersonaId={selectedPersona?.id || null}
            onSelect={(p) => setSelectedPersona(p)}
          />
          <ModelSelector
            selectedModelId={selectedModel?.id || null}
            onSelect={(m) => setSelectedModel({ id: m.id, model_id: m.model_id })}
          />
          {chatId && <ShareChat chatId={chatId} userId={user.id} />}
          <button onClick={signOut} className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title="Sign Out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-2xl space-y-4">
          {loadingMsgs ? (
            <div className="flex flex-col items-center gap-3 py-8">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`h-12 rounded-2xl bg-secondary/50 animate-pulse ${i === 2 ? "w-3/4 self-end" : "w-4/5 self-start"}`}
                />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <motion.div className="relative mb-4">
                <div className="absolute -inset-3 rounded-full bg-primary/20 blur-2xl animate-sphere-pulse" />
                <motion.img
                  src="/logo.png"
                  alt="AI Assistant"
                  className="relative h-16 w-16 rounded-2xl shadow-lg"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.div>
              <h2 className="font-heading text-xl font-semibold text-iridescent">
                {selectedPersona ? selectedPersona.name : "Hello! 👋"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                {selectedPersona?.description || "How can I help you today?"}
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                <kbd className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[10px]">/</kbd>
                <span>Quick commands</span>
                <span className="mx-1 text-border">•</span>
                <kbd className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[10px]">⌘K</kbd>
                <span>Search</span>
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {messages.map((msg, i) => (
                <ChatMessage
                  key={`${i}-${msg.role}`}
                  role={msg.role}
                  content={msg.content}
                  index={i}
                  onRegenerate={msg.role === "assistant" ? () => handleRegenerate(i) : undefined}
                  onEdit={msg.role === "user" ? (newContent) => handleEditMessage(i, newContent) : undefined}
                  onOpenArtifact={(artifact) => setActiveArtifact(artifact)}
                />
              ))}
            </AnimatePresence>
          )}
          {isStreaming && messages[messages.length - 1]?.role !== "assistant" && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-border glass-strong p-3 md:p-4">
        <div className="relative mx-auto flex max-w-2xl items-end gap-2">
          <SlashCommands input={input} onSelect={handleSlashCommand} visible={input.startsWith("/")} />
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx" />
          <PromptLibrary onSelect={(prompt) => setInput(prompt)} />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => fileInputRef.current?.click()}
            className="flex h-10 w-10 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Paperclip className="h-5 w-5" />
          </motion.button>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your message or / for commands..."
            disabled={isStreaming}
            rows={1}
            className="flex-1 resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 auto-resize-textarea"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={isStreaming || !input.trim()}
            className="flex h-10 w-10 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all hover:brightness-110 disabled:opacity-50 glow-primary"
          >
            {isStreaming ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>
    </div>
  );

  const mainContent = (
    <div className="flex flex-1 flex-col min-w-0 h-full">
      <ChatTabs
        tabs={tabs}
        activeTabId={activeTabId}
        onSelectTab={setActiveTabId}
        onCloseTab={handleCloseTab}
        onNewTab={handleNewTab}
      />
      {chatPanel}
    </div>
  );

  return (
    <div className="flex h-screen">
      <div className="mesh-gradient" />
      
      <ChatSidebar
        userId={user.id}
        activeChatId={chatId}
        onSelectChat={handleSelectChatFromSidebar}
        onNewChat={handleNewChat}
        onNavigate={(page) => navigate(`/${page}`)}
        isAdmin={isAdmin}
      />

      {activeArtifact ? (
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          <ResizablePanel defaultSize={55} minSize={30}>
            {mainContent}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={45} minSize={25}>
            <ArtifactViewer artifact={activeArtifact} onClose={() => setActiveArtifact(null)} />
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        mainContent
      )}

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} userId={user.id} onSelectChat={(id) => { handleSelectChatFromSidebar(id); setSearchOpen(false); }} />
    </div>
  );
};

export default Chat;
