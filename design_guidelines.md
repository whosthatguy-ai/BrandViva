# BrandViva AI - Design Guidelines

## Design Approach

**Selected Approach:** Modern SaaS Design System with Creative Accents

**Rationale:** BrandViva AI is a productivity tool requiring clarity and efficiency, but serves creative purposes (branding/naming). We'll blend clean, functional SaaS patterns (Linear/Notion-inspired) with subtle creative flourishes to inspire confidence while maintaining usability.

**Design Principles:**
- Clarity over decoration - every element serves a purpose
- Immediate value presentation - show capability without scrolling
- Generous breathing room - white space creates focus
- Progressive disclosure - complexity revealed as needed

---

## Typography

**Font Stack:**
- Primary: Inter (via Google Fonts CDN)
- Headings: Inter (600-700 weight)
- Body: Inter (400-500 weight)

**Hierarchy:**
- Hero Headline: text-5xl md:text-6xl, font-bold
- Section Headings: text-3xl md:text-4xl, font-semibold
- Subsection Headings: text-xl md:text-2xl, font-semibold
- Body Text: text-base md:text-lg
- Small Text/Labels: text-sm
- Micro Text: text-xs

---

## Layout System

**Spacing Primitives:** Consistent use of Tailwind units: 2, 4, 8, 12, 16, 24
- Component padding: p-4 to p-8
- Section spacing: py-12 md:py-20
- Gap between elements: gap-4 to gap-8
- Container max-width: max-w-6xl

**Grid Structure:**
- Single column on mobile (base)
- 2-column layouts on tablet (md:grid-cols-2)
- Maximum 3 columns on desktop where appropriate (lg:grid-cols-3)

---

## Component Library

### Navigation Header
- Sticky top navigation with backdrop blur
- Logo left (✨ BrandViva AI text with gradient accent)
- Right-aligned CTA button (subtle, non-distracting)
- Minimal height (h-16), clean separation via border-b

### Hero Section (Above Fold)
- Compelling headline + supporting tagline
- Primary generator form immediately visible
- No full-height viewport forcing - natural height based on content
- Gradient background treatment (purple/blue gradient as mentioned)
- Form inputs with generous padding, rounded corners (rounded-lg)

### Generator Form
- Clean card design with subtle shadow (shadow-lg)
- Labeled inputs with clear hierarchy
- Range slider for quantity with live value display
- Primary CTA button: Bold, gradient background, prominent sizing
- Input fields: border-2, focus:ring treatment, rounded-lg

### Results Table
- Clean alternating row backgrounds for scannability
- Column headers: Sticky on scroll, bold weight
- Status indicators: Colored badges (green for available, red for taken)
- Action buttons: Small, clean, icon + text where appropriate
- Responsive: Stack to cards on mobile (< md breakpoint)

### Footer
- Multi-column layout (3-4 columns on desktop, stacked on mobile)
- Trust badges row: Horizontal flex layout with icons
- Links organized by category
- Subtle top border separation
- Contact/email collection form integrated

### Buttons
**Primary Button:**
- Gradient background (purple to blue)
- White text, font-semibold
- px-6 py-3 sizing
- rounded-lg
- Hover: Slight scale transform or brightness increase
- Blur background when placed over images

**Secondary Button:**
- Border-2, transparent background
- Hover: Filled background with subtle transition

### Status Badges
- Pill-shaped (rounded-full)
- Inline-flex with icon + text
- Size: px-3 py-1, text-sm
- Available: Green (bg-green-100, text-green-800)
- Taken: Red (bg-red-100, text-red-800)
- Unknown: Gray (bg-gray-100, text-gray-600)

---

## Page Structure

**Landing Page Sections (in order):**

1. **Hero Section** (py-12 md:py-20)
   - Headline + tagline centered
   - Generator form in prominent card
   - Background: Subtle gradient overlay

2. **How It Works** (py-16 md:py-24)
   - 3-column grid on desktop
   - Icon + title + description cards
   - Clean, numbered steps or icons

3. **Features Grid** (py-16 md:py-24)
   - 2-3 column responsive grid
   - Feature cards with icons
   - Brief descriptions (2-3 lines max)

4. **Results Preview/Demo** (py-16 md:py-24)
   - Show example table output
   - Demonstrates value proposition
   - Reinforces trust

5. **Trust Signals** (py-12 md:py-16)
   - Centered badges/stats
   - "AI-Powered" | "Instant Results" | "10,000+ Names Generated"

6. **Footer** (py-12)
   - Multi-column navigation
   - Newsletter signup
   - Trust badges
   - Legal links

---

## Images

**Hero Background:**
- Abstract gradient background (purple to blue) - no photo required
- Alternatively: Subtle geometric patterns or mesh gradient

**Feature Section Icons:**
- Use Heroicons library (CDN)
- Outline style for consistency
- Size: w-12 h-12 or w-16 h-16

**No large hero image required** - focus on clean gradients and typography for immediate tool accessibility.

---

## Key Design Notes

- **No viewport forcing:** Sections use natural height, never force 100vh
- **Vertical rhythm:** Consistent py-12 to py-24 section spacing
- **Mobile-first:** All layouts stack cleanly on mobile
- **Immediate value:** Generator form above the fold, no scrolling required to use tool
- **Trust-building:** Badges and social proof integrated naturally throughout
- **Gradient accents:** Purple-to-blue gradient for primary elements (buttons, backgrounds)
- **Clean data presentation:** Results table is scannable, not cluttered