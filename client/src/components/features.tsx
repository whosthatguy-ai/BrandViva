import { Zap, Target, Clock, Shield, Palette, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Zap,
    title: "Instant Generation",
    description: "Get creative business names in seconds, not hours of brainstorming.",
  },
  {
    icon: Target,
    title: "Keyword Targeting",
    description: "Add keywords to get names that perfectly match your brand vision.",
  },
  {
    icon: Clock,
    title: "Real-time Domain Check",
    description: "Instantly verify .com domain availability for every generated name.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your business ideas are never stored or shared with anyone.",
  },
  {
    icon: Palette,
    title: "Brandable Names",
    description: "AI-crafted names that are memorable, unique, and easy to spell.",
  },
  {
    icon: TrendingUp,
    title: "Modern & Trendy",
    description: "Stay ahead with names that resonate with today's market trends.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose BrandViva AI?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to find and secure the perfect business name
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="hover-elevate transition-all duration-200">
              <CardContent className="pt-6 pb-6 px-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                </div>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
