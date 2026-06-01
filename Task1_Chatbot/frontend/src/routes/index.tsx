import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Features } from "@/components/site/Features";
import { ChatbotPreview } from "@/components/site/ChatbotPreview";
import { About } from "@/components/site/About";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Octo-ai · Smart AI Chat Assistant" },
      { name: "description", content: "Experience smooth and intelligent conversations in a clean, modern interface. Octo-ai is a premium AI chat assistant for focused work." },
      { property: "og:title", content: "Octo-ai · Smart AI Chat Assistant" },
      { property: "og:description", content: "Premium AI chat assistant with smart replies, fast response, AI conversations, and voice support." },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <ChatbotPreview />
        <About />
      </main>
      <Footer />
    </div>
  );
}
