import { useState, useEffect, useRef } from "react";
import { Sparkles, Send, Plus, Search, MessageSquare, Settings } from "lucide-react";

interface MessageType {
  id: string;
  role: "user" | "assistant";
  content: string | React.ReactNode;
}

const chats = [
  { title: "Rule-based Chatbot", time: "Active" },
  { title: "NLP Flow Design", time: "1h" },
  { title: "College Info Bot", time: "Yesterday" },
];

export function ChatbotPreview() {
  const [messages, setMessages] = useState<MessageType[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I am your rule-based AI assistant. How can I help you today?"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom of the message container on new message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Handle message sending logic
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;

    // 1. Add user message to state
    const userMsgId = Date.now().toString();
    setMessages((prev) => [...prev, { id: userMsgId, role: "user", content: trimmed }]);
    setInputValue("");
    
    // 2. Show typing indicator
    setIsTyping(true);

    try {
      // 3. Make POST request to Flask Backend
      const response = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Server responded with an error");
      }

      const data = await response.json();
      
      // 4. Add bot response to state
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "assistant", content: data.reply }
      ]);
    } catch (error) {
      console.error("API error:", error);
      // Fallback error message in case backend is offline
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Oops! I'm having trouble reaching my Flask server. Please make sure the backend is running on http://127.0.0.1:5000"
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Reset chat helper
  const handleResetChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        role: "assistant",
        content: "Chat reset! Hello again! How can I help you today?"
      }
    ]);
  };

  return (
    <section id="preview" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-azure">Live Preview</p>
          <h2 className="mt-3 text-4xl md:text-5xl">A workspace for your thoughts</h2>
          <p className="mt-4 text-muted-foreground">
            A premium chat interface inspired by the tools you already love. Test the rule-based NLP flow in real-time.
          </p>
        </div>

        <div className="shadow-elevated relative mt-14 overflow-hidden rounded-3xl border border-border/60 bg-card">
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] min-h-[560px]">
            {/* Sidebar */}
            <aside className="border-r border-border/60 bg-muted/40 p-4 hidden md:flex md:flex-col">
              <div className="flex items-center gap-2 px-2 py-1">
                <div className="bg-sky-gradient flex h-7 w-7 items-center justify-center rounded-lg">
                  <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.4} />
                </div>
                <span className="text-sm font-semibold tracking-tight">Octo-ai</span>
              </div>

              <button 
                onClick={handleResetChat}
                className="bg-sky-gradient mt-5 flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-medium text-white shadow-soft transition-transform hover:scale-[1.02]"
              >
                <Plus className="h-4 w-4" /> Reset chat
              </button>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-background/80 px-3 py-2 shadow-soft">
                <Search className="h-3.5 w-3.5 text-muted-foreground" />
                <input className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none" placeholder="Search chats" />
              </div>

              <p className="mt-5 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Recent Sessions</p>
              <div className="mt-2 space-y-1">
                {chats.map((c, i) => (
                  <button
                    key={c.title}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${i === 0 ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"}`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <MessageSquare className="h-3 w-3" /> {c.title}
                    </span>
                    <span className="text-[10px] opacity-60">{c.time}</span>
                  </button>
                ))}
              </div>

              <div className="mt-auto flex items-center gap-2 rounded-xl bg-background/60 p-2">
                <div className="bg-sky-gradient h-7 w-7 rounded-full" />
                <div className="flex-1">
                  <p className="text-xs font-medium">Alex Morgan</p>
                  <p className="text-[10px] text-muted-foreground">Pro plan</p>
                </div>
                <Settings className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </aside>

            {/* Conversation */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b border-border/60 px-6 py-4">
                <div>
                  <p className="text-sm font-semibold">Rule-based Chatbot</p>
                  <p className="text-[11px] text-muted-foreground">Octo Assistant · Status: Active</p>
                </div>
                <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-medium text-azure">Local NLP Flask Server</span>
              </div>

              {/* Message List */}
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6 max-h-[380px]">
                {messages.map((msg) => (
                  <Message key={msg.id} role={msg.role}>
                    {msg.content}
                  </Message>
                ))}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-muted px-4 py-3 shadow-soft">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-azure" style={{ animationDelay: "0ms" }} />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-azure" style={{ animationDelay: "120ms" }} />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-azure" style={{ animationDelay: "240ms" }} />
                    </div>
                  </div>
                )}
                
                {/* Scroll Target */}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Bar */}
              <div className="border-t border-border/60 p-4">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2 rounded-2xl border border-border bg-background px-4 py-3 shadow-soft">
                  <input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    placeholder="Message Octo…"
                    disabled={isTyping}
                  />
                  <button 
                    type="submit"
                    disabled={isTyping || !inputValue.trim()}
                    className="bg-sky-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-soft transition-transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                <p className="mt-2 text-center text-[10px] text-muted-foreground">Octo can make mistakes. Verify important info.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Message({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-soft ${
          isUser
            ? "bg-sky-gradient rounded-tr-md text-white"
            : "rounded-tl-md bg-muted text-foreground"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

