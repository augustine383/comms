
import { Button } from "@/components/ui/button";
import { MessageSquare, Zap, Shield, ChevronRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20">C</div>
            <span className="text-2xl font-headline font-bold text-primary">ConvertoBot AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
            <Link href="#solutions" className="text-sm font-medium hover:text-primary transition-colors">Solutions</Link>
            <Link href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">Pricing</Link>
          </div>
          <Link href="/admin">
            <Button variant="default" className="rounded-full px-6">Login Dashboard</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold animate-pulse">
              <Zap className="w-4 h-4" /> Now with GenAI Flow Generation
            </div>
            <h1 className="text-5xl md:text-7xl font-headline font-bold text-foreground leading-tight">
              Turn WhatsApp Inquiries into <span className="text-primary">Qualified Revenue</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Automate lead qualification, score intent instantly, and recover dead leads with AI-powered follow-ups. Built for businesses that can't afford to wait.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/admin/config">
                <Button size="lg" className="rounded-full h-14 px-8 text-lg gap-2 shadow-xl shadow-primary/30">
                  Build Your Flow <ChevronRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-lg border-2">
                Watch Demo
              </Button>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10" />
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-headline font-bold">Everything you need to scale</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Modular, intelligent, and designed to plug directly into your existing WhatsApp channel.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Instant Qualification",
                desc: "Ask the right questions the second they message. Stop wasting time on tyre-kickers.",
                icon: <MessageSquare className="w-8 h-8 text-primary" />
              },
              {
                title: "Intent Scoring",
                desc: "AI identifies high-priority leads based on budget, timeline, and sentiment.",
                icon: <Zap className="w-8 h-8 text-accent" />
              },
              {
                title: "Automated Follow-ups",
                desc: "Stop leaks in your sales funnel with a multi-stage automated recovery sequence.",
                icon: <Shield className="w-8 h-8 text-green-500" />
              }
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-2xl bg-white border border-border hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                <div className="mb-6">{f.icon}</div>
                <h3 className="text-xl font-headline font-bold mb-3">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="bg-primary rounded-3xl p-12 md:p-20 text-white relative overflow-hidden text-center shadow-2xl">
            <div className="relative z-10 space-y-8 max-w-2xl mx-auto">
              <h2 className="text-4xl font-headline font-bold leading-tight">Ready to reclaim your lost WhatsApp revenue?</h2>
              <p className="text-white/80 text-lg">Join 500+ car dealers, realtors, and wholesalers using ConvertoBot AI.</p>
              <Link href="/admin">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full h-14 px-10 text-lg font-bold">
                  Start Free Trial
                </Button>
              </Link>
            </div>
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-accent/20 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© 2024 ConvertoBot AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
