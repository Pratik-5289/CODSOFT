import { Code2, Brain, Smartphone } from "lucide-react";

const points = [
  { icon: Code2, title: "Built using Python", desc: "A robust backend with battle-tested ML tooling." },
  { icon: Brain, title: "Intelligent conversation system", desc: "Context, memory and tone that feels natural." },
  { icon: Smartphone, title: "Responsive experience", desc: "Beautiful across desktop, tablet and mobile." },
];

export function About() {
  return (
    <section id="about" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-azure">About</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Crafted with care, calm by design.</h2>
            <p className="mt-4 max-w-md text-muted-foreground">
              Octo-ai is built for people who want a quieter, more focused assistant — one that disappears into your workflow.
            </p>
          </div>
          <div className="space-y-3">
            {points.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card-gradient flex items-start gap-4 rounded-2xl border border-border/60 p-5 shadow-soft">
                <div className="bg-sky-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-soft">
                  <Icon className="h-4.5 w-4.5 text-white" strokeWidth={2.2} />
                </div>
                <div>
                  <p className="font-medium text-foreground">{title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
