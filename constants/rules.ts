export const EMAIL_RULES = {
  firstLine: { 
    maxWords: 12,
    description: 'Opening line should be concise and attention-grabbing'
  },
  subjectLine: { 
    maxWords: 3, 
    suffix: '{{companyname}}',
    description: 'Subject lines should be short and include company name'
  },
  body: { 
    maxSentences: 4, 
    maxParagraphs: 4,
    description: 'Keep body concise and scannable'
  },
  totalWords: { 
    max: 80,
    description: 'Total email should not exceed 80 words'
  },
  allowedCTAs: [
    'Open to learning more?',
    'Worth learning about?',
    'Worth a chat?',
    'Worth exploring?'
  ],
  qaCheck: 'Does this sound generic?'
};

export const FOUNDATION_QUESTIONS = {
  whatWeDo: {
    prompt: 'What specific outcome do you create? (Not service category)',
    example: {
      bad: 'We do cold email',
      good: 'We build cold email systems that book 15-30 qualified calls per month'
    },
    template: 'We [specific action] that [specific measurable outcome]'
  },
  whoFor: {
    prompt: 'Who specifically do you serve?',
    example: {
      bad: 'Marketing agencies',
      good: 'Marketing agencies doing 50-200K/month who want to add outbound as a channel'
    },
    template: 'We work with [specific type] who [specific situation/pain]'
  },
  how: {
    prompt: 'What is your mechanism/process?',
    example: {
      bad: 'We get you leads',
      good: 'We build a custom lead magnet, drive traffic through cold email, and nurture replies through a 5-touch sequence until they book'
    },
    template: 'The way we do this is [step 1], then [step 2], then [step 3]'
  },
  problems: {
    prompt: 'What problems do you solve? (Their words, not yours)',
    example: {
      bad: 'We provide email marketing services',
      good: "We solve the feast or famine problem where you're either drowning in work or panicking about where the next client comes from"
    }
  },
  proof: {
    prompt: 'Who else have you helped with specific results?',
    example: {
      bad: "We've worked with over 50 companies",
      good: 'We helped [Similar Company] go from 0 to 30 booked calls/month in 60 days'
    }
  },
  benefit: {
    prompt: "What's the real benefit/ROI?",
    example: {
      bad: "You'll get more leads",
      good: "You won't have to rely on just inbound or referrals again"
    },
    template: "If you pay us [X], you'll get [Y], which means [Z return]"
  }
};

export const VARIABLE_CATEGORIES = {
  personalization: {
    description: '1-to-1 unique, requires individual research',
    effort: 'High (2-5 min/lead)',
    examples: ['firstline', 'targetquestion', 'recentaction']
  },
  segmentation: {
    description: '1-to-many reusable, based on role/industry',
    effort: 'Low (create once, reuse 100s)',
    examples: ['targettitle', 'howbulletpoints', 'signals']
  },
  offer: {
    description: 'Campaign-level flexible, for A/B testing',
    effort: 'Low (test different angles)',
    examples: ['CTAoffer']
  }
};

export const STANDARD_VARIABLES = [
  '{{firstname}}',
  '{{companyname}}',
  '{{jobtitle}}',
  '{{size}}'
]; // Don't count toward 6 custom limit

export const DETECTION_PATTERNS = {
  firstline: {
    patterns: [
      /noticed .+ focus on/i,
      /saw .+ approach to/i,
      /love .+ position on/i,
      /\w+'s .+ is (smart|strong|impressive)/i
    ],
    maxWords: 12
  },
  targettitle: {
    patterns: [
      /most (advisors|founders|CTOs|CEOs|marketers)/i,
      /help (advisors|founders|companies)/i
    ]
  },
  howbulletpoints: {
    patterns: [
      /• .+\n• .+/,
      /\* .+\n\* .+/
    ]
  },
  signals: {
    patterns: [
      /signals.+miss:/i,
      /unconventional signals/i
    ]
  },
  targetquestion: {
    patterns: [
      /^Question: .+\?$/m,
      /how are you .+\?/i
    ]
  },
  CTAoffer: {
    patterns: [
      /wondering if .+ plays a role/i,
      /open to (exploring|learning|a demo)/i
    ]
  }
};

export const SPINTAX_RULES = {
  optionCount: { min: 3, max: 4 },
  doNotSpintax: [
    '{{firstname}}',
    '{{companyname}}',
    '{{jobtitle}}',
    '{{size}}',
    // All custom variables
    // CTAs
  ],
  wordQuality: {
    forbidden: ['leverage', 'synergy', 'optimize', 'streamline', 'cutting-edge'],
    required: 'Simple, conversational, easy to understand'
  }
};

export const SPINTAX_LEVELS = {
  light: {
    description: 'Just key phrases/verbs',
    targets: ['openingVerb', 'greeting'],
    example: '{{RANDOM | Saw | Noticed | Just saw}}'
  },
  medium: {
    description: 'Phrases and sentence structures',
    targets: ['openingVerb', 'greeting', 'transitions', 'valueFraming'],
    example: '{{RANDOM | NectarVet eliminates this | We solve this | Our platform fixes this}}'
  },
  heavy: {
    description: 'Multiple variations throughout nearly every sentence',
    targets: ['all except variables and CTAs'],
    example: 'Full sentence variations'
  }
};

export const SPINTAX_LIBRARY = {
  greetings: ['Hi', 'Hey', 'Hello'],
  openingVerbs: ['Saw', 'Noticed', 'Just saw', 'Came across'],
  transitions: ['Quick question', 'Curious', 'Wondering'],
  painAcknowledgment: ['frustrated with', 'dealing with', 'tired of', 'struggling with'],
  valueFraming: ['Result', 'Outcome', 'This means', 'Bottom line'],
  actionPhrases: ['transforms', 'revolutionizes', 'streamlines', 'changes'],
  followUpOpeners: ['Following up on', 'Quick follow-up about', 'Circling back on'],
  proofIntros: ['Practices see', 'Clinics achieve', 'Teams report', 'Companies get']
};

export const PROMPT_TYPES = {
  recentaction: {
    purpose: 'Find recent company action related to solution',
    outputFormat: '2-3 phrases, <13 words each',
    lookFor: ['New hires', 'Funding', 'Product launches', 'Partnerships', 'Expansion']
  },
  casestudyliner: {
    purpose: 'Match prospect to relevant case study',
    outputFormat: 'Single sentence using template',
    template: 'Our client, {{CASE STUDY COMPANY NAME}}, a {{SUMMARIZED COMPANY SPACE}}, {{RESULT ACHIEVED}} using [Client Name].',
    matchCriteria: 'Similar challenges, not just industry'
  },
  investigationbullets: {
    purpose: 'Industry-specific benefit bullets',
    outputFormat: '3 bullets, <20 words each',
    requirement: 'Conversational, avoid jargon'
  },
  investigationvalue: {
    purpose: 'Simple value statement',
    outputFormat: '<15 words, conversational',
    requirement: 'Non-technical, executive-friendly'
  },
  firstline: {
    purpose: 'Personalized opening observation',
    outputFormat: '<12 words',
    lookFor: ['Awards', 'Milestones', 'Content published', 'Company initiatives']
  },
  targetquestion: {
    purpose: 'Challenging question about their process',
    outputFormat: 'Single question, thought-provoking',
    requirement: 'Challenge current approach'
  }
};
