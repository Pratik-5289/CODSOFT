import { Sparkles, Send } from "lucide-react";

export function ChatPreviewCard() {
  return (
    <div className="glass shadow-glass overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <div className="flex items-center gap-2">
          <div className="bg-sky-gradient flex h-7 w-7 items-center justify-center rounded-lg">
            <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.4} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Octo Assistant</p>
            <p className="text-[11px] text-muted-foreground">Online · typing</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-azure/40" />
          <span className="h-2 w-2 rounded-full bg-azure/40" />
          <span className="h-2 w-2 rounded-full bg-azure/40" />
        </div>
      </div>

      <div className="space-y-3 px-5 py-6">
        <div className="flex justify-end">
          <div className="bg-sky-gradient max-w-[80%] rounded-2xl rounded-tr-md px-4 py-2.5 text-sm text-white shadow-soft">
            How can I structure my product roadmap?
          </div>
        </div>
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-card px-4 py-2.5 text-sm text-foreground shadow-soft">
            Start by grouping work into <span className="font-medium text-azure">Now, Next, Later</span>. I can sketch a template for you.
          </div>
        </div>
        <div className="flex justify-start">
          <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-card px-4 py-3 shadow-soft">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-azure" style={{animationDelay:"0ms"}} />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-azure" style={{animationDelay:"120ms"}} />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-azure" style={{animationDelay:"240ms"}} />
          </div>
        </div>
      </div>

      <div className="border-t border-border/60 p-3">
        <div className="flex items-center gap-2 rounded-2xl bg-background/80 px-4 py-2.5 shadow-soft">
          <input
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            placeholder="Ask Octo anything…"
            readOnly
          />
          <button className="bg-sky-gradient flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-soft transition-transform hover:scale-105">
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
