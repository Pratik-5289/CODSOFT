import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="mx-auto mt-4 max-w-6xl px-4">
        <nav className="glass shadow-soft flex items-center justify-between rounded-full px-5 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-sky-gradient flex h-8 w-8 items-center justify-center rounded-xl shadow-soft">
              <Sparkles className="h-4 w-4 text-white" strokeWidth={2.4} />
            </div>
            <span className="text-base font-semibold tracking-tight text-foreground">
              Octo<span className="text-azure">-ai</span>
            </span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
            <a href="#preview" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Preview</a>
            <a href="#about" className="text-sm text-muted-foreground transition-colors hover:text-foreground">About</a>
          </div>
          <a
            href="#preview"
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform hover:scale-[1.02]"
          >
            Start Chat
          </a>
        </nav>
      </div>
    </header>
  );
}
