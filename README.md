# CEH - Cold Email Hub

AI-powered cold email generation platform with 4 core tools for creating, analyzing, and optimizing cold email campaigns.

## Features

### 1. Email Generator
Generate 8 email variants (6 initial outreach + 2 follow-ups) using 24 proven cold email styles from top sales influencers.

- **24 Email Styles**: Choose from GEX, Myamples, IntentSignal, Josh Braun, Samantha McKenna, and more
- **6 Variant Types**: Bullet Points, Personalized, Direct, and Short formats
- **Hard Rules Enforcement**: Word limits, sentence counts, and forbidden phrases
- **Real-time Validation**: See word counts and quality checks for each email

### 2. Variable Generator
Convert clean emails into reusable templates with smart variable detection.

- **3 Variable Categories**: Personalization, Segmentation, and Offer variables
- **Automatic Detection**: Identifies first lines, target titles, bullet points, and more
- **CSV Export**: Get headers for your email sending platform
- **Effort Indicators**: Know which variables require high vs low effort

### 3. Prompt Generator
Create production-ready AI prompts for personalization variables.

- **Multiple Variable Types**: First lines, case study liners, investigation bullets, etc.
- **Business Context Integration**: Add your results and clients for case study matching
- **Forbidden Phrases**: Built-in lists to prevent generic AI output
- **Complete Examples**: Each prompt includes multiple example outputs

### 4. Spintax Generator
Add spintax variations for deliverability and A/B testing.

- **3 Spintax Levels**: Light, Medium, and Heavy variation density
- **Smart Preservation**: Variables and CTAs are never spintaxed
- **Live Preview**: See one random variation at a time
- **Variation Counter**: Know exactly how many unique combinations exist

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: Claude API (claude-sonnet-4-20250514)
- **Components**: Custom UI component library

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Anthropic API key

### Installation

1. Clone the repository:
```bash
cd CEH
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Add your Anthropic API key to `.env.local`:
```
ANTHROPIC_API_KEY=your_api_key_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
CEH/
├── app/
│   ├── api/
│   │   ├── generate-email/      # Email generation endpoint
│   │   ├── generate-variables/  # Variable extraction endpoint
│   │   ├── generate-prompts/    # Prompt generation endpoint
│   │   └── generate-spintax/    # Spintax generation endpoint
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                      # Shared UI components
│   ├── EmailGenerator/          # Email generator components
│   ├── VariableGenerator/       # Variable generator components
│   ├── PromptGenerator/         # Prompt generator components
│   └── SpintaxGenerator/        # Spintax generator components
├── constants/
│   ├── styles.ts                # 24 email style definitions
│   ├── skeletons.ts             # Email variant structures
│   └── rules.ts                 # Email rules and limits
├── lib/
│   ├── prompts/                 # Claude prompts for each generator
│   ├── utils/                   # Helper functions
│   └── claude.ts                # Claude API client
└── public/
```

## Email Styles

The platform includes 24 email styles:

### Original Styles (1-6)
1. **GEX** - Casual authenticity with "poke the bear" questions
2. **Myamples** - "Correct me if wrong" with client lookalikes
3. **IntentSignal** - Ultra-short (3 sentences) with behavioral triggers
4. **Sugex** - Multi-angle AI personalization
5. **Golden** - Pain stat shock with future pain scenarios
6. **Copyamples** - Permission CTAs with anti-patterns

### Influencer Styles (7-23)
7. **Josh Braun** - Neutral questions, detachment over desperation
8. **Samantha McKenna** - SMYKM deep personalization
9. **Justin Michael** - JM Spear ultra-short (3 lines)
10. **Kyle Coleman** - 5-element formula, under 125 words
11. **Jason Bay** - REPLY Method, under 80 words
12. **Jordan Crawford** - Value-first, product-agnostic
13. **Kellen Casebeer** - Message-market fit testing
14. **Jed Mahrle** - Phase diagnosis frameworks
15. **Jen Allen-Knuth** - Problem Prompter, Cost of Inaction
16. **Will Allred** - Lavender frameworks
17. **Florin Tatulea** - Storyselling with specificity
18. **Eric Nowoslawski** - Signal-based at scale
19. **Vin Matano** - Creative multi-channel
20. **Mark Colgan** - Trigger + segment targeting
21. **Nick Abraham** - 3-layer hyper-personalization
22. **Charlotte Johnson** - Triple-tap multi-channel
23. **Mohan Muthoo** - GTM Engineering focus

### Meta Style (24)
24. **Combo** - Strategic blend of all styles

## Hard Rules

All generated emails follow these constraints:

- **First Line**: Maximum 12 words
- **Subject Line**: Maximum 3 words + {{companyname}}
- **Body**: Maximum 4 sentences, 4 paragraphs
- **Total Words**: Maximum 80
- **Allowed CTAs**: 
  - "Open to learning more?"
  - "Worth learning about?"
  - "Worth a chat?"
  - "Worth exploring?"

## API Routes

### POST /api/generate-email
Generate 8 email variants based on style and inputs.

### POST /api/generate-variables
Extract variables from a clean email.

### POST /api/generate-prompts
Generate AI prompts for personalization variables.

### POST /api/generate-spintax
Add spintax variations to an email template.

## Cross-Section Flow

The tools are designed to work together:

1. **Email Generator** → Send to Variable Generator
2. **Variable Generator** → Send to Spintax Generator
3. Final output ready for your email sending platform

## License

MIT
