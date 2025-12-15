import { z } from "zod";

export const generateNamesRequestSchema = z.object({
  businessIdea: z.string().min(1, "Business idea is required"),
  keywords: z.string().optional(),
  quantity: z.number().min(5).max(20).default(10),
});

export type GenerateNamesRequest = z.infer<typeof generateNamesRequestSchema>;

export const generatedNameSchema = z.object({
  name: z.string(),
});

export const generateNamesResponseSchema = z.object({
  success: z.boolean(),
  names: z.array(z.string()),
  generatedAt: z.string(),
});

export type GenerateNamesResponse = z.infer<typeof generateNamesResponseSchema>;

export const checkDomainRequestSchema = z.object({
  names: z.array(z.string()).min(1).max(50),
});

export type CheckDomainRequest = z.infer<typeof checkDomainRequestSchema>;

export const domainResultSchema = z.object({
  name: z.string(),
  domain: z.string(),
  available: z.boolean(),
  affiliateLink: z.string().nullable(),
  status: z.string(),
});

export type DomainResult = z.infer<typeof domainResultSchema>;

export const checkDomainResponseSchema = z.object({
  success: z.boolean(),
  results: z.array(domainResultSchema),
  note: z.string().optional(),
});

export type CheckDomainResponse = z.infer<typeof checkDomainResponseSchema>;
