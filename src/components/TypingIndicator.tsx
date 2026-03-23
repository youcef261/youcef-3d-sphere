const TypingIndicator = () => (
  <div className="flex items-center gap-3">
    <div className="flex h-8 w-8 items-center justify-center rounded-full overflow-hidden">
      <img src="/logo.png" alt="AI" className="h-full w-full object-cover" />
    </div>
    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm glass px-4 py-3">
      <div className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
      <div className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
      <div className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
    </div>
  </div>
);

export default TypingIndicator;
