export interface EmailStyle {
  name: string;
  traits: string[];
  openingStyle: string;
  ctaStyle: string;
  description?: string;
}

export const EMAIL_STYLES: Record<number, EmailStyle> = {
  // ORIGINAL STYLES (1-6)
  1: {
    name: 'GEX',
    traits: ['Casual authenticity', 'Recency waterfall', '"Poke the bear" questions'],
    openingStyle: 'casual',
    ctaStyle: 'question',
    description: 'Casual, authentic approach with probing questions'
  },
  2: {
    name: 'Myamples',
    traits: ['"Correct me if wrong"', 'Client lookalikes', 'Performance offers'],
    openingStyle: 'assumptive',
    ctaStyle: 'permission',
    description: 'Assumptive approach with client similarity proof'
  },
  3: {
    name: 'IntentSignal',
    traits: ['Ultra-short (3 sentences)', 'Earnings call quotes', 'Behavioral triggers'],
    openingStyle: 'signal-based',
    ctaStyle: 'minimal',
    description: 'Ultra-brief signal-based outreach'
  },
  4: {
    name: 'Sugex',
    traits: ['4-email sequences', '10 campaign angles', 'AI personalization'],
    openingStyle: 'varied',
    ctaStyle: 'soft',
    description: 'Multi-angle AI-powered personalization'
  },
  5: {
    name: 'Golden',
    traits: ['Pain stat shock', 'Future pain scenarios', '"Think this can help?"'],
    openingStyle: 'pain-focused',
    ctaStyle: 'assumptive',
    description: 'Pain-centric with future pain projection'
  },
  6: {
    name: 'Copyamples',
    traits: ['Permission CTAs', 'Anti-patterns to avoid'],
    openingStyle: 'direct',
    ctaStyle: 'permission',
    description: 'Direct approach with permission-based closing'
  },

  // INFLUENCER STYLES (7-23)
  7: {
    name: 'Josh Braun',
    traits: ['"Poke the Bear" neutral questions', 'Detachment over desperation', 'Yes/No CTAs'],
    openingStyle: 'question',
    ctaStyle: 'binary',
    description: 'Non-needy questioning approach'
  },
  8: {
    name: 'Samantha McKenna',
    traits: ['SMYKM (Show Me You Know Me)', '7 elements', 'Deep personalization', 'Flexible CTAs'],
    openingStyle: 'research-heavy',
    ctaStyle: 'flexible',
    description: 'Heavy research-based personalization'
  },
  9: {
    name: 'Justin Michael',
    traits: ['JM Spear ultra-short (3 lines, no spacing)', 'Pattern interrupt', '"Thoughts?"'],
    openingStyle: 'ultra-short',
    ctaStyle: 'one-word',
    description: 'Extremely brief pattern-interrupt style'
  },
  10: {
    name: 'Kyle Coleman',
    traits: ['5-element formula', 'Relevance > personalization', '5x5x5 method', 'Under 125 words'],
    openingStyle: 'relevance-first',
    ctaStyle: 'soft',
    description: 'Relevance-focused concise messaging'
  },
  11: {
    name: 'Jason Bay',
    traits: ['REPLY Method', 'Under 80 words', 'Observation→problem→proof→interest CTA'],
    openingStyle: 'observation',
    ctaStyle: 'interest',
    description: 'Observation-led problem-solution flow'
  },
  12: {
    name: 'Jordan Crawford',
    traits: ['Value-first research', 'Say nothing about product', 'Quantify problems'],
    openingStyle: 'value-first',
    ctaStyle: 'subtle',
    description: 'Value-only, product-agnostic approach'
  },
  13: {
    name: 'Kellen Casebeer',
    traits: ['Message-market fit testing', 'Mini-sequences', 'Clay workflows'],
    openingStyle: 'test-driven',
    ctaStyle: 'varied',
    description: 'Test-driven iterative messaging'
  },
  14: {
    name: 'Jed Mahrle',
    traits: ['Phase diagnosis', 'Practical frameworks'],
    openingStyle: 'diagnostic',
    ctaStyle: 'practical',
    description: 'Framework-based diagnostic approach'
  },
  15: {
    name: 'Jen Allen-Knuth',
    traits: ['Problem Prompter', 'Cost of Inaction', 'Unsure tone CTAs'],
    openingStyle: 'problem-focused',
    ctaStyle: 'unsure-tone',
    description: 'Problem amplification with soft close'
  },
  16: {
    name: 'Will Allred',
    traits: ['Lavender frameworks', 'Observation→insight→challenge', 'Frameworks > templates'],
    openingStyle: 'insight',
    ctaStyle: 'challenge',
    description: 'Insight-driven framework approach'
  },
  17: {
    name: 'Florin Tatulea',
    traits: ['10 Laws of Copywriting', 'Storyselling', 'Specificity (326% not 300%)'],
    openingStyle: 'story',
    ctaStyle: 'specific',
    description: 'Story-driven specific messaging'
  },
  18: {
    name: 'Eric Nowoslawski',
    traits: ['Signal-based at scale', '1.5M emails/month', 'Clay + AI personalization'],
    openingStyle: 'signal-based',
    ctaStyle: 'scaled',
    description: 'High-volume signal-based outreach'
  },
  19: {
    name: 'Vin Matano',
    traits: ['Creative multi-channel', 'Video prospecting', "Can't scale creative"],
    openingStyle: 'creative',
    ctaStyle: 'multi-channel',
    description: 'Creative multi-touch approach'
  },
  20: {
    name: 'Mark Colgan',
    traits: ['Trigger + segment targeting', 'Smaller lists (82-400)', '13-17% reply rates'],
    openingStyle: 'trigger-based',
    ctaStyle: 'targeted',
    description: 'Trigger-based targeted outreach'
  },
  21: {
    name: 'Nick Abraham',
    traits: ['3-layer hyper-personalization', '40%+ response rates', 'Social follow intent'],
    openingStyle: 'hyper-personalized',
    ctaStyle: 'social',
    description: 'Multi-layer hyper-personalization'
  },
  22: {
    name: 'Charlotte Johnson',
    traits: ['Triple-tap Day 1', 'Value-adds', 'Break-up emails', 'Multi-channel drip'],
    openingStyle: 'multi-touch',
    ctaStyle: 'value-add',
    description: 'Multi-touch value-add sequences'
  },
  23: {
    name: 'Mohan Muthoo',
    traits: ['GTM Engineering', 'Deliverability-first', 'Uncertainty subject lines'],
    openingStyle: 'gtm',
    ctaStyle: 'uncertainty',
    description: 'GTM engineering focused approach'
  },

  // META STYLE (24)
  24: {
    name: 'Combo',
    traits: ['Strategic blend', 'Rotates openings/bodies/CTAs', 'Never repeats combinations'],
    openingStyle: 'mixed',
    ctaStyle: 'rotated',
    description: 'Strategic blend of all styles'
  }
};

export const STYLE_OPTIONS = Object.entries(EMAIL_STYLES).map(([key, value]) => ({
  value: parseInt(key),
  label: `${key}. ${value.name}`,
  description: value.description
}));
