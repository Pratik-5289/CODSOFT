import { MessageSquare, Zap, Brain, Mic } from "lucide-react";

const features = [
  { icon: MessageSquare, title: "Smart Replies", desc: "Context-aware suggestions that pick up your tone and intent." },
  { icon: Zap, title: "Fast Response", desc: "Sub-second answers powered by streamlined inference pipelines." },
  { icon: Brain, title: "AI Conversations", desc: "Long-context memory keeps your threads coherent across days." },
  { icon: Mic, title: "Voice Support", desc: "Talk naturally — Octo listens, transcribes, and replies in voice." },
];

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-azure">Features</p>
          <h2 className="mt-3 text-4xl md:text-5xl">Everything you need, nothing you don't</h2>
          <p className="mt-4 text-muted-foreground">
            A focused toolkit designed for thoughtful conversations and real productivity.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-card-gradient group relative overflow-hidden rounded-2xl border border-border/60 p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="bg-sky-gradient mb-5 flex h-11 w-11 items-center justify-center rounded-xl shadow-soft">
                <Icon className="h-5 w-5 text-white" strokeWidth={2.2} />
              </div>
              <h3 className="text-lg font-semibold text-foreground" style={{fontFamily:"var(--font-sans)", letterSpacing:"-0.01em"}}>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-soft/40 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
