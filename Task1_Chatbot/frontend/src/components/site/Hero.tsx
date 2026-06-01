import { ArrowRight, Sparkles } from "lucide-react";
import { ChatPreviewCard } from "./ChatPreviewCard";

export function Hero() {
  return (
    <section className="bg-hero relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-7">
            <div className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-steel shadow-soft">
              <Sparkles className="h-3.5 w-3.5 text-azure" />
              Introducing Octo-ai · v1.0
            </div>
            <h1 className="text-5xl leading-[1.05] md:text-6xl lg:text-7xl">
              <span className="text-gradient">Smart AI Chat</span>
              <br />
              <span className="text-foreground">Assistant</span>
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
              Experience smooth and intelligent conversations in a clean, modern interface — designed for clarity, built for speed.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#preview"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background shadow-elevated transition-transform hover:scale-[1.02]"
              >
                Start Chat
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#features"
                className="rounded-full border border-border bg-card/60 px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-card"
              >
                Explore features
              </a>
            </div>
            <div className="flex items-center gap-6 pt-2 text-xs text-muted-foreground">
              <div className="flex -space-x-2">
                {[0,1,2,3].map(i => (
                  <div key={i} className="bg-sky-gradient h-7 w-7 rounded-full border-2 border-background" />
                ))}
              </div>
              <span>Trusted by 12k+ early adopters</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-8 bg-sky-gradient opacity-30 blur-3xl" />
            <div className="relative animate-float">
              <ChatPreviewCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
