# BrandViva AI

## Overview

BrandViva AI is an AI-powered business name generator with domain availability checking. Users describe their business idea, and the application generates creative, brandable names using OpenAI's GPT model, then checks .com domain availability via DNS lookup. The tool provides affiliate links to domain registrars for monetization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state, React hooks for local state
- **Styling**: Tailwind CSS with custom design system using CSS variables for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives with custom styling)
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful endpoints with Zod schema validation
- **Rate Limiting**: express-rate-limit (10 generations per 15 minutes, 50 domain checks per 15 minutes)
- **AI Integration**: OpenAI API (gpt-4o-mini for name generation)
- **Domain Checking**: Native Node.js DNS resolution (promisified dns.resolve)

### Data Layer
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains Zod validation schemas
- **Migrations**: Drizzle Kit for database migrations (`drizzle-kit push`)

### Project Structure
```
├── client/           # React frontend application
│   └── src/
│       ├── components/   # UI components (shadcn + custom)
│       ├── pages/        # Route page components
│       ├── hooks/        # Custom React hooks
│       └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route definitions
│   └── static.ts     # Static file serving for production
├── shared/           # Shared code between client and server
│   └── schema.ts     # Zod schemas for API validation
└── migrations/       # Database migration files
```

### Design System
- Modern SaaS design with creative accents (Linear/Notion-inspired)
- Inter font family via Google Fonts
- Purple primary color scheme (HSL 262)
- Light/dark mode support via CSS variables
- Component-first approach with consistent spacing (Tailwind units)

## External Dependencies

### AI Services
- **OpenAI API**: Used for generating creative business names via GPT model
- Environment variable: `OPENAI_API_KEY`

### Database
- **PostgreSQL**: Primary data store
- Environment variable: `DATABASE_URL`
- ORM: Drizzle with drizzle-zod for schema validation

### Domain Registrar Affiliate
- **Namecheap/GoDaddy**: Affiliate program for domain purchase links
- Environment variable: `AFFILIATE_ID_NAMECHEAP`

### Development Tools
- **Replit Plugins**: cartographer, dev-banner, runtime-error-modal for Replit environment
- **Vite**: Development server with HMR support