import { Sparkles, Twitter, Github, Linkedin, Send } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="bg-sky-gradient flex h-8 w-8 items-center justify-center rounded-xl shadow-soft">
                <Sparkles className="h-4 w-4 text-white" strokeWidth={2.4} />
              </div>
              <span className="text-base font-semibold tracking-tight">Octo<span className="text-azure">-ai</span></span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              A calm, intelligent assistant for your everyday work.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {[Twitter, Github, Linkedin, Send].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-steel transition-colors hover:text-azure"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} Octo-ai. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
