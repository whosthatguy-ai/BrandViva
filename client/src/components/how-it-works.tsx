import { Lightbulb, Sparkles, Globe, Rocket } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    icon: Lightbulb,
    title: "Describe Your Idea",
    description: "Tell us about your business concept and add optional keywords to guide the AI.",
  },
  {
    icon: Sparkles,
    title: "AI Generates Names",
    description: "Our AI creates unique, memorable business names tailored to your vision.",
  },
  {
    icon: Globe,
    title: "Check Availability",
    description: "Instantly see which .com domains are available for your new brand.",
  },
  {
    icon: Rocket,
    title: "Launch Your Brand",
    description: "Register your perfect domain and start building your business today.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Generate the perfect business name in four simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <Card key={step.title} className="relative overflow-visible">
              <CardContent className="pt-8 pb-6 px-6 text-center">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg">
                    <step.icon className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-xs font-semibold text-primary mb-2">
                    STEP {index + 1}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
