import { SPINTAX_RULES, SPINTAX_LEVELS, SPINTAX_LIBRARY } from '@/constants/rules';

export type SpintaxLevel = 'light' | 'medium' | 'heavy';

export function getSpintaxGeneratorPrompt(
  emailTemplate: string,
  level: SpintaxLevel
): string {
  const levelConfig = SPINTAX_LEVELS[level];

  return `You are an expert at creating email spintax for deliverability and testing. Convert the email template into spintax format.

## INPUT EMAIL TEMPLATE
${emailTemplate}

## SPINTAX LEVEL: ${level.toUpperCase()}
${levelConfig.description}
Targets: ${levelConfig.targets.join(', ')}
Example: ${levelConfig.example}

## SPINTAX FORMAT
Use this exact format: {{RANDOM | option1 | option2 | option3}}
- Minimum ${SPINTAX_RULES.optionCount.min} options per spintax
- Maximum ${SPINTAX_RULES.optionCount.max} options per spintax
- Options separated by " | " (space, pipe, space)

## DO NOT SPINTAX
These elements must remain unchanged:
${SPINTAX_RULES.doNotSpintax.join(', ')}
- Any {{variablename}} placeholders
- CTAs (call-to-action phrases)
- Specific numbers or statistics
- Company names or proper nouns

## WORD QUALITY
Forbidden words (never use): ${SPINTAX_RULES.wordQuality.forbidden.join(', ')}
Required quality: ${SPINTAX_RULES.wordQuality.required}

## SPINTAX LIBRARY (use these as options)

### Greetings
${SPINTAX_LIBRARY.greetings.join(', ')}

### Opening Verbs
${SPINTAX_LIBRARY.openingVerbs.join(', ')}

### Transitions
${SPINTAX_LIBRARY.transitions.join(', ')}

### Pain Acknowledgment
${SPINTAX_LIBRARY.painAcknowledgment.join(', ')}

### Value Framing
${SPINTAX_LIBRARY.valueFraming.join(', ')}

### Action Phrases
${SPINTAX_LIBRARY.actionPhrases.join(', ')}

### Follow-up Openers
${SPINTAX_LIBRARY.followUpOpeners.join(', ')}

### Proof Intros
${SPINTAX_LIBRARY.proofIntros.join(', ')}

## LEVEL-SPECIFIC INSTRUCTIONS

${level === 'light' ? `
### LIGHT LEVEL
- Only spintax greetings and opening verbs
- Keep sentence structure intact
- Maximum 2-3 spintax blocks per email
- Focus on variety without changing meaning
` : level === 'medium' ? `
### MEDIUM LEVEL
- Spintax greetings, verbs, transitions, and key phrases
- Can vary sentence openings and transitions
- Maximum 5-7 spintax blocks per email
- Maintain core message while adding variety
` : `
### HEAVY LEVEL
- Spintax nearly every sentence except variables and CTAs
- Create multiple full sentence variations
- Maximum 10-15 spintax blocks per email
- Each email send should feel notably different
`}

## OUTPUT FORMAT
Return JSON:
{
  "spintaxEmail": "The email with spintax applied",
  "variationsCount": 0,
  "preservedElements": ["list", "of", "unchanged", "elements"],
  "spintaxBlocks": [
    {
      "original": "Original text",
      "spintax": "{{RANDOM | option1 | option2 | option3}}",
      "options": ["option1", "option2", "option3"]
    }
  ]
}

## QUALITY GUIDELINES
- All options should be semantically equivalent
- Options should sound natural and conversational
- Don't force spintax where it sounds unnatural
- Test each option mentally - would you send it?
- Maintain consistent tone across all variations

## ABSOLUTELY FORBIDDEN
- Spintaxing variable placeholders
- Creating grammatically incorrect variations
- Using corporate jargon in any option
- Making options that change the meaning
- Spintaxing specific data points or results

Generate the spintax version now.`;
}

export function calculateVariations(spintaxEmail: string): number {
  const matches = spintaxEmail.match(/\{\{RANDOM \|[^}]+\}\}/g);
  if (!matches) return 1;

  return matches.reduce((total, match) => {
    const options = match.split('|').length;
    return total * options;
  }, 1);
}

export function expandSpintax(spintaxEmail: string): string {
  return spintaxEmail.replace(/\{\{RANDOM \|([^}]+)\}\}/g, (_, options) => {
    const optionList = options.split('|').map((o: string) => o.trim());
    const randomIndex = Math.floor(Math.random() * optionList.length);
    return optionList[randomIndex];
  });
}
