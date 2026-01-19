export interface VariantSkeleton {
  type: string;
  structure: string[];
  description: string;
}

export const VARIANT_SKELETONS = {
  step1: {
    A: {
      type: 'Bullet Points',
      structure: [
        'greeting',
        'firstLine', // compliment/observation
        'transitionLine', // identifies pain point
        'howBulletPoints', // solution features
        'riskReversal',
        'cta'
      ],
      description: 'Opens with observation, transitions to pain, lists solution features with bullets'
    },
    B: {
      type: 'Bullet Points',
      structure: [
        'greeting',
        'firstLine',
        'transitionQuestion', // identifies need
        'solutionStatement',
        'howBulletPoints',
        'riskReversal',
        'cta'
      ],
      description: 'Question-led transition with solution bullets'
    },
    C: {
      type: 'Personalized',
      structure: [
        'greetingWithFirstLine',
        'problemStatement', // competitive disadvantage
        'solutionWithSignals', // differentiation proof
        'simpleCta'
      ],
      description: 'Highly personalized with competitive insight'
    },
    D: {
      type: 'Personalized',
      structure: [
        'greetingWithFirstLine',
        'qualifyingQuestion', // challenge their approach
        'solutionStatement',
        'simpleCta'
      ],
      description: 'Opens with personalization, challenges current approach'
    },
    E: {
      type: 'Direct',
      structure: [
        'greeting',
        'painPointStatement', // universal challenge
        'solutionWithProof', // specific outcome
        'riskReversal',
        'cta'
      ],
      description: 'Direct pain-solution-proof structure'
    },
    F: {
      type: 'Short',
      structure: [
        'greetingWithFirstLine',
        'exploratoryQuestion' // opens dialogue
      ],
      description: 'Ultra-short exploratory approach'
    }
  },
  step2: {
    A: {
      type: 'Value Restate',
      structure: [
        'greeting',
        'painPointStatement', // universal struggle
        'solutionStatement', // division of labor
        'proofPoint', // specific outcome
        'riskReversal',
        'cta'
      ],
      description: 'Restates value proposition with new proof'
    },
    B: {
      type: 'Question-led',
      structure: [
        'greeting',
        'qualifyingQuestion', // current state assessment
        'solutionStatement', // what we do
        'processClarification', // what we don't require
        'riskReversal',
        'simpleCta'
      ],
      description: 'Opens with qualifying question, clarifies process'
    }
  }
};

export const VARIANT_LABELS = {
  step1: {
    A: 'Bullet Points - Observation Led',
    B: 'Bullet Points - Question Led',
    C: 'Personalized - Competitive',
    D: 'Personalized - Challenge',
    E: 'Direct - Pain Solution',
    F: 'Short - Exploratory'
  },
  step2: {
    A: 'Value Restate',
    B: 'Question-led'
  }
};
