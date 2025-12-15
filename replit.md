# BrandViva AI

AI-powered business name generator with domain availability checking.

## Project Overview
A SaaS application that helps entrepreneurs find the perfect business name using AI and instantly checks .com domain availability.

## Current Status
**Phase 1 (MVP) Complete** - Name generation + domain checking working

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **AI**: OpenAI GPT-4o-mini for name generation
- **Domain Check**: DNS resolution

## API Endpoints
- `POST /api/generate` - Generate business names (rate limited: 10/15min)
- `POST /api/check-domain` - Check .com domain availability (rate limited: 50/15min)

## Environment Variables Required
- `OPENAI_API_KEY` - OpenAI API key for name generation
- `AFFILIATE_ID_NAMECHEAP` - (Optional) Namecheap affiliate ID for monetization

## Development Commands
- `npm run dev` - Start development server on port 5000

## Future Phases (from user's roadmap)
- Phase 2: Social media handle checking, email collection
- Phase 3: Stripe payments, PDF generation, AI logos
- Phase 4: User authentication, dashboard, subscriptions
- Phase 5: SEO, programmatic landing pages
- Phase 6: B2B API, white-label solution

## Known Issues
- OpenAI API key needs billing/credits to function
