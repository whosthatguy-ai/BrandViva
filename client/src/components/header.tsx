import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            BrandViva <span className="text-primary">AI</span>
          </span>
        </div>
        <nav className="flex items-center gap-2">
          <a 
            href="#how-it-works" 
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground px-3 py-2"
            data-testid="link-how-it-works"
          >
            How It Works
          </a>
          <a 
            href="#features" 
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground px-3 py-2"
            data-testid="link-features"
          >
            Features
          </a>
        </nav>
      </div>
    </header>
  );
}
