import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatTab {
  id: string;
  title: string;
  chatId: string | null;
}

interface ChatTabsProps {
  tabs: ChatTab[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
}

const ChatTabs = ({ tabs, activeTabId, onSelectTab, onCloseTab, onNewTab }: ChatTabsProps) => {
  if (tabs.length <= 1) return null;

  return (
    <div className="flex items-center gap-0.5 border-b border-border bg-secondary/30 px-1 pt-1 overflow-x-auto scrollbar-hide">
      <AnimatePresence mode="popLayout">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            layout
            initial={{ opacity: 0, scale: 0.9, width: 0 }}
            animate={{ opacity: 1, scale: 1, width: "auto" }}
            exit={{ opacity: 0, scale: 0.9, width: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onSelectTab(tab.id)}
            className={cn(
              "group relative flex items-center gap-1.5 rounded-t-lg px-3 py-1.5 text-xs font-medium transition-colors min-w-0 max-w-[180px] shrink-0",
              activeTabId === tab.id
                ? "bg-background text-foreground border border-b-0 border-border shadow-sm"
                : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
            )}
          >
            <MessageSquare className="h-3 w-3 shrink-0" />
            <span className="truncate" dir="rtl">{tab.title}</span>
            {tabs.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                className={cn(
                  "shrink-0 rounded p-0.5 transition-colors",
                  activeTabId === tab.id
                    ? "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    : "opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                )}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </motion.button>
        ))}
      </AnimatePresence>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onNewTab}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ml-0.5"
        title="تبويب جديد"
      >
        <Plus className="h-3.5 w-3.5" />
      </motion.button>
    </div>
  );
};

export default ChatTabs;
