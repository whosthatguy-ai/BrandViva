import { Sparkles, Zap, Globe, Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="flex flex-wrap justify-center gap-6 mb-8">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">AI-Powered</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Instant Results</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border">
            <Globe className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Domain Check via DNS</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Secure & Private</span>
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold">
              BrandViva <span className="text-primary">AI</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Generate creative, memorable business names with AI. 
            Check domain availability instantly and launch your brand today.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-privacy">
              Privacy Policy
            </a>
            <span className="hidden sm:inline">|</span>
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-terms">
              Terms of Service
            </a>
            <span className="hidden sm:inline">|</span>
            <a href="#" className="hover:text-foreground transition-colors" data-testid="link-contact">
              Contact
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            BrandViva AI © {new Date().getFullYear()} | All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
