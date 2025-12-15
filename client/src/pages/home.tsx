import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { GeneratorForm } from "@/components/generator-form";
import { ResultsTable } from "@/components/results-table";
import { HowItWorks } from "@/components/how-it-works";
import { Features } from "@/components/features";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { DomainResult, GenerateNamesResponse, CheckDomainResponse } from "@shared/schema";

interface GenerateFormData {
  businessIdea: string;
  keywords?: string;
  quantity: number;
}

export default function Home() {
  const [results, setResults] = useState<DomainResult[]>([]);
  const [isCheckingDomains, setIsCheckingDomains] = useState(false);
  const { toast } = useToast();

  const generateMutation = useMutation({
    mutationFn: async (data: GenerateFormData) => {
      setResults([]);
      
      const generateResponse = await apiRequest<GenerateNamesResponse>(
        "POST",
        "/api/generate",
        data
      );

      if (!generateResponse.success || !generateResponse.names.length) {
        throw new Error("Failed to generate names");
      }

      setIsCheckingDomains(true);

      const domainResponse = await apiRequest<CheckDomainResponse>(
        "POST",
        "/api/check-domain",
        { names: generateResponse.names }
      );

      setIsCheckingDomains(false);

      if (!domainResponse.success) {
        throw new Error("Failed to check domains");
      }

      return domainResponse.results;
    },
    onSuccess: (data) => {
      setResults(data);
      const availableCount = data.filter(r => r.available).length;
      toast({
        title: "Names Generated!",
        description: `Found ${availableCount} available domains out of ${data.length} names.`,
      });
    },
    onError: (error: Error) => {
      setIsCheckingDomains(false);
      toast({
        title: "Generation Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = (data: GenerateFormData) => {
    generateMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <section className="relative py-12 md:py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
          
          <div className="container relative mx-auto px-4 md:px-6">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Sparkles className="h-4 w-4" />
                AI-Powered Name Generator
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
                Your Brand, <span className="text-primary">Instantly</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Generate creative, memorable business names with AI. 
                Check .com domain availability in seconds.
              </p>
            </div>

            <GeneratorForm 
              onGenerate={handleGenerate} 
              isLoading={generateMutation.isPending || isCheckingDomains}
            />
          </div>
        </section>

        {results.length > 0 && (
          <section className="py-12 md:py-16 bg-muted/20">
            <div className="container mx-auto px-4 md:px-6">
              <ResultsTable 
                results={results} 
                isCheckingDomains={isCheckingDomains}
              />
            </div>
          </section>
        )}

        <HowItWorks />
        <Features />
      </main>

      <Footer />
    </div>
  );
}
