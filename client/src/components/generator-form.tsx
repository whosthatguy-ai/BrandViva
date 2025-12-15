import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  businessIdea: z.string().min(3, "Please describe your business idea (at least 3 characters)"),
  keywords: z.string().optional(),
  quantity: z.number().min(5).max(20).default(10),
});

type FormValues = z.infer<typeof formSchema>;

interface GeneratorFormProps {
  onGenerate: (data: FormValues) => void;
  isLoading: boolean;
}

export function GeneratorForm({ onGenerate, isLoading }: GeneratorFormProps) {
  const [quantity, setQuantity] = useState(10);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessIdea: "",
      keywords: "",
      quantity: 10,
    },
  });

  const handleSubmit = (data: FormValues) => {
    onGenerate({ ...data, quantity });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg border-2">
      <CardContent className="p-6 md:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="businessIdea"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">
                    What's your business idea?
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., sustainable fashion marketplace"
                      className="h-12 text-base"
                      data-testid="input-business-idea"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="keywords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">
                    Keywords <span className="text-muted-foreground font-normal">(optional, comma-separated)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., eco-friendly, fashion, marketplace"
                      className="h-12 text-base"
                      data-testid="input-keywords"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-base font-semibold">
                  Number of names
                </label>
                <span className="text-2xl font-bold text-primary" data-testid="text-quantity">
                  {quantity}
                </span>
              </div>
              <Slider
                value={[quantity]}
                onValueChange={(value) => setQuantity(value[0])}
                min={5}
                max={20}
                step={1}
                className="w-full"
                data-testid="slider-quantity"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>5</span>
                <span>20</span>
              </div>
            </div>

            <Button 
              type="submit" 
              size="lg" 
              className="w-full h-14 text-lg font-semibold"
              disabled={isLoading}
              data-testid="button-generate"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate Names
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
