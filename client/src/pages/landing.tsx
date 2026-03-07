import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Activity, Zap, Factory } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center animate-fade-in-up">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-sm font-medium mb-8">
        <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
        v2.0 Smart Industrial Analytics
      </div>
      
      <h1 className="text-5xl md:text-7xl font-display font-bold text-white max-w-4xl leading-tight tracking-tight mb-6">
        Optimize Manufacturing with <span className="text-primary glow-text">AI Precision</span>
      </h1>
      
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed">
        SmartBatch AI correlates energy, carbon footprints, and production yield to discover the exact golden signature for your industrial machines.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-20">
        <Button asChild size="lg" className="h-14 px-8 text-lg font-medium shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all hover:-translate-y-1">
          <Link href="/dashboard">
            Enter Dashboard <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg font-medium border-white/10 hover:bg-white/5 transition-all hover:-translate-y-1">
          <Link href="/upload">
            Upload Dataset
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        {[
          {
            icon: Activity,
            title: "Yield Optimization",
            description: "Maximize output while maintaining strict quality control parameters.",
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20"
          },
          {
            icon: Zap,
            title: "Energy Efficiency",
            description: "Reduce power consumption per batch without sacrificing speed.",
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            border: "border-amber-500/20"
          },
          {
            icon: Factory,
            title: "Carbon Reduction",
            description: "Lower your carbon footprint to meet strict environmental targets.",
            color: "text-green-500",
            bg: "bg-green-500/10",
            border: "border-green-500/20"
          }
        ].map((feature, i) => (
          <div 
            key={i} 
            className="glass-panel p-8 rounded-2xl flex flex-col items-center text-center hover-elevate opacity-0 animate-fade-in-up"
            style={{ animationDelay: `${(i + 1) * 150}ms` }}
          >
            <div className={`h-14 w-14 rounded-xl flex items-center justify-center mb-6 ${feature.bg} ${feature.border} border`}>
              <feature.icon className={`h-7 w-7 ${feature.color}`} />
            </div>
            <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
            <p className="text-muted-foreground">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
