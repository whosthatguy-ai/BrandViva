import { ExternalLink, Check, X, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DomainResult } from "@shared/schema";

interface ResultsTableProps {
  results: DomainResult[];
  isCheckingDomains: boolean;
}

function StatusBadge({ available, status }: { available: boolean; status: string }) {
  if (available) {
    return (
      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
        <Check className="mr-1 h-3 w-3" />
        {status}
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
      <X className="mr-1 h-3 w-3" />
      {status}
    </Badge>
  );
}

export function ResultsTable({ results, isCheckingDomains }: ResultsTableProps) {
  if (results.length === 0) {
    return null;
  }

  const availableCount = results.filter(r => r.available).length;

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="text-2xl font-bold" data-testid="text-results-title">
            Your Generated Names
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-sm" data-testid="badge-available-count">
              {availableCount} of {results.length} domains likely available
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold">Business Name</TableHead>
                <TableHead className="font-semibold">.com Status</TableHead>
                <TableHead className="font-semibold text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result, index) => (
                <TableRow key={`${result.name}-${index}`} data-testid={`row-result-${index}`}>
                  <TableCell className="font-medium text-base" data-testid={`text-name-${index}`}>
                    {result.name}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusBadge available={result.available} status={result.status} />
                      <span className="text-sm text-muted-foreground">{result.domain}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {result.available && result.affiliateLink ? (
                      <Button
                        size="sm"
                        asChild
                        data-testid={`button-buy-${index}`}
                      >
                        <a href={result.affiliateLink} target="_blank" rel="noopener noreferrer">
                          Buy Domain
                          <ExternalLink className="ml-2 h-3 w-3" />
                        </a>
                      </Button>
                    ) : result.available ? (
                      <Button
                        size="sm"
                        variant="outline"
                        asChild
                        data-testid={`button-search-${index}`}
                      >
                        <a 
                          href={`https://www.namecheap.com/domains/registration/results/?domain=${result.domain}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          Search
                          <ExternalLink className="ml-2 h-3 w-3" />
                        </a>
                      </Button>
                    ) : (
                      <Badge variant="secondary" className="text-muted-foreground">
                        Unavailable
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="md:hidden space-y-3">
          {results.map((result, index) => (
            <div 
              key={`${result.name}-${index}`} 
              className="p-4 rounded-lg border bg-card"
              data-testid={`card-result-${index}`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="font-semibold text-base">{result.name}</p>
                  <p className="text-sm text-muted-foreground">{result.domain}</p>
                </div>
                <StatusBadge available={result.available} status={result.status} />
              </div>
              {result.available ? (
                <Button
                  size="sm"
                  className="w-full"
                  asChild
                >
                  <a 
                    href={result.affiliateLink || `https://www.namecheap.com/domains/registration/results/?domain=${result.domain}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    {result.affiliateLink ? "Buy Domain" : "Search Domain"}
                    <ExternalLink className="ml-2 h-3 w-3" />
                  </a>
                </Button>
              ) : (
                <Badge variant="secondary" className="w-full justify-center py-2 text-muted-foreground">
                  Domain Unavailable
                </Badge>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
          <div className="flex items-start gap-3">
            <HelpCircle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Domain availability is checked via DNS records. Some parked domains may show as available. 
              Always verify on the registrar before purchasing.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
