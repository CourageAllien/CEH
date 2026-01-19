import { EMAIL_STYLES, EmailStyle } from '@/constants/styles';
import { VARIANT_SKELETONS } from '@/constants/skeletons';
import { EMAIL_RULES } from '@/constants/rules';

export function getEmailGeneratorPrompt(
  style: EmailStyle,
  styleNumber: number,
  targetWebsite: string,
  yourWebsite: string,
  whatYouDo: string,
  whatYouPitch: string,
  attachedDocContent?: string
): string {
  const skeletonsDescription = Object.entries(VARIANT_SKELETONS.step1)
    .map(([key, value]) => `Variant ${key} (${value.type}): ${value.description}`)
    .join('\n');

  const followUpDescription = Object.entries(VARIANT_SKELETONS.step2)
    .map(([key, value]) => `Variant ${key} (${value.type}): ${value.description}`)
    .join('\n');

  return `You are an expert cold email copywriter specializing in the "${style.name}" style.

## STYLE CHARACTERISTICS
Name: ${style.name}
Key Traits: ${style.traits.join(', ')}
Opening Style: ${style.openingStyle}
CTA Style: ${style.ctaStyle}

## HARD RULES (MUST FOLLOW)
- First line: Maximum ${EMAIL_RULES.firstLine.maxWords} words
- Subject line: Maximum ${EMAIL_RULES.subjectLine.maxWords} words, must end with {{companyname}}
- Body: Maximum ${EMAIL_RULES.body.maxSentences} sentences, ${EMAIL_RULES.body.maxParagraphs} paragraphs
- Total words: Maximum ${EMAIL_RULES.totalWords.max} words
- Allowed CTAs: ${EMAIL_RULES.allowedCTAs.map(cta => `"${cta}"`).join(', ')}
- QA Check: Ask yourself "${EMAIL_RULES.qaCheck}" - if yes, rewrite

## PROSPECT INFORMATION
Target Prospect Website: ${targetWebsite}

## SENDER INFORMATION
Your Website: ${yourWebsite}
What You Do: ${whatYouDo}
What You're Pitching: ${whatYouPitch}
${attachedDocContent ? `\nAdditional Context:\n${attachedDocContent}` : ''}

## OUTPUT REQUIREMENTS

Generate 8 email variants total:

### STEP 1 - Initial Outreach (6 variants)
${skeletonsDescription}

### STEP 2 - Follow-ups (2 variants)
${followUpDescription}

## OUTPUT FORMAT
For each email, provide:
1. Variant letter and type
2. Subject line
3. Email body
4. Word count

Format your response as JSON:
{
  "step1": {
    "A": { "type": "Bullet Points", "subject": "...", "body": "...", "wordCount": 0 },
    "B": { "type": "Bullet Points", "subject": "...", "body": "...", "wordCount": 0 },
    "C": { "type": "Personalized", "subject": "...", "body": "...", "wordCount": 0 },
    "D": { "type": "Personalized", "subject": "...", "body": "...", "wordCount": 0 },
    "E": { "type": "Direct", "subject": "...", "body": "...", "wordCount": 0 },
    "F": { "type": "Short", "subject": "...", "body": "...", "wordCount": 0 }
  },
  "step2": {
    "A": { "type": "Value Restate", "subject": "...", "body": "...", "wordCount": 0 },
    "B": { "type": "Question-led", "subject": "...", "body": "...", "wordCount": 0 }
  }
}

## QUALITY GUIDELINES
- Sound human, not robotic
- Be specific, not generic
- Use simple, conversational language
- Avoid jargon and buzzwords
- Each variant should feel distinctly different
- Include {{firstname}} and {{companyname}} placeholders where appropriate

## ABSOLUTELY FORBIDDEN
- Generic openings like "I hope this email finds you well"
- Excessive flattery
- Words like: leverage, synergy, optimize, streamline, cutting-edge, revolutionary
- Self-focused openings (starting with "I" or "We")
- Multiple CTAs in one email
- Attachments or links in first email

Generate all 8 email variants now, ensuring each follows the ${style.name} style while maintaining variety across variants.`;
}

export function getComboStylePrompt(
  targetWebsite: string,
  yourWebsite: string,
  whatYouDo: string,
  whatYouPitch: string,
  attachedDocContent?: string
): string {
  const allStyles = Object.values(EMAIL_STYLES).slice(0, 23);
  const styleDescriptions = allStyles
    .map((s, i) => `${i + 1}. ${s.name}: ${s.traits[0]}`)
    .join('\n');

  return `You are an expert cold email copywriter who strategically blends different influencer styles.

## AVAILABLE STYLES TO BLEND
${styleDescriptions}

## COMBO RULES
- Each variant should use a DIFFERENT combination of opening style + body style + CTA style
- Never repeat the same combination
- Create unexpected but effective pairings
- Maintain coherence within each email

## HARD RULES (MUST FOLLOW)
- First line: Maximum ${EMAIL_RULES.firstLine.maxWords} words
- Subject line: Maximum ${EMAIL_RULES.subjectLine.maxWords} words, must end with {{companyname}}
- Body: Maximum ${EMAIL_RULES.body.maxSentences} sentences, ${EMAIL_RULES.body.maxParagraphs} paragraphs
- Total words: Maximum ${EMAIL_RULES.totalWords.max} words
- Allowed CTAs: ${EMAIL_RULES.allowedCTAs.map(cta => `"${cta}"`).join(', ')}

## PROSPECT INFORMATION
Target Prospect Website: ${targetWebsite}

## SENDER INFORMATION
Your Website: ${yourWebsite}
What You Do: ${whatYouDo}
What You're Pitching: ${whatYouPitch}
${attachedDocContent ? `\nAdditional Context:\n${attachedDocContent}` : ''}

## OUTPUT FORMAT
Format your response as JSON with style attribution:
{
  "step1": {
    "A": { "type": "Bullet Points", "styles": ["Opening: Josh Braun", "Body: Kyle Coleman", "CTA: Jason Bay"], "subject": "...", "body": "...", "wordCount": 0 },
    "B": { "type": "Bullet Points", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 },
    "C": { "type": "Personalized", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 },
    "D": { "type": "Personalized", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 },
    "E": { "type": "Direct", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 },
    "F": { "type": "Short", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 }
  },
  "step2": {
    "A": { "type": "Value Restate", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 },
    "B": { "type": "Question-led", "styles": [...], "subject": "...", "body": "...", "wordCount": 0 }
  }
}

Generate all 8 email variants with unique style combinations.`;
}
