import { STANDARD_VARIABLES, VARIABLE_CATEGORIES } from '@/constants/rules';

export function getVariableGeneratorPrompt(cleanEmail: string): string {
  return `You are an expert at analyzing cold emails and identifying elements that should be converted to variables for personalization at scale.

## INPUT EMAIL
${cleanEmail}

## VARIABLE CATEGORIES

### 1. Personalization Variables (1-to-1 unique)
${VARIABLE_CATEGORIES.personalization.description}
Effort: ${VARIABLE_CATEGORIES.personalization.effort}
Examples: ${VARIABLE_CATEGORIES.personalization.examples.join(', ')}

### 2. Segmentation Variables (1-to-many reusable)
${VARIABLE_CATEGORIES.segmentation.description}
Effort: ${VARIABLE_CATEGORIES.segmentation.effort}
Examples: ${VARIABLE_CATEGORIES.segmentation.examples.join(', ')}

### 3. Offer Variables (Campaign-level)
${VARIABLE_CATEGORIES.offer.description}
Effort: ${VARIABLE_CATEGORIES.offer.effort}
Examples: ${VARIABLE_CATEGORIES.offer.examples.join(', ')}

## STANDARD VARIABLES (Already exist, don't recreate)
${STANDARD_VARIABLES.join(', ')}

## DETECTION GUIDELINES

Look for and replace:
1. **First Lines** - Opening observations/compliments (max 12 words)
   - "Noticed your focus on..." → {{firstline}}
   - "Saw your approach to..." → {{firstline}}

2. **Target Titles** - Role-specific language
   - "Most advisors..." → "Most {{targettitle}}s..."
   - "Help founders..." → "Help {{targettitle}}s..."

3. **How Bullet Points** - Solution features in bullet form
   - Multiple bullets describing process → {{howbulletpoints}}

4. **Signals** - Industry-specific triggers
   - "signals advisors miss" → "signals {{targettitle}}s miss" or {{signals}}

5. **Target Questions** - Challenging questions
   - Specific questions about their process → {{targetquestion}}

6. **CTA Offers** - Variable call-to-action offers
   - "wondering if X plays a role" → {{CTAoffer}}

7. **Recent Actions** - Company-specific recent events
   - References to specific company news → {{recentaction}}

8. **Case Study References** - Specific client mentions
   - "We helped [Company] achieve..." → {{casestudyliner}}

## RULES
- Maximum 6 custom variables (excluding standard variables)
- Each variable name should be lowercase, no spaces
- Variables use double curly braces: {{variablename}}
- Preserve email structure and flow
- Don't over-variablize - keep some static elements for consistency

## OUTPUT FORMAT
Return JSON:
{
  "rawTemplate": "The email with {{variables}} inserted",
  "variables": [
    {
      "name": "variablename",
      "category": "personalization|segmentation|offer",
      "description": "What this variable represents",
      "originalText": "The text that was replaced",
      "effort": "High|Low",
      "instructions": "How to generate/find this data"
    }
  ],
  "csvHeaders": ["firstname", "companyname", "variablename1", "variablename2"]
}

Analyze the email and identify all elements that should be variables.`;
}

export function getVariableInstructions(variableName: string): string {
  const instructions: Record<string, string> = {
    firstline: 'Research the prospect\'s LinkedIn, company website, or recent news. Find something specific and genuine to compliment or observe. Keep under 12 words.',
    targettitle: 'Use the prospect\'s job title or a common title in their industry segment.',
    howbulletpoints: 'Customize bullet points based on the prospect\'s industry or specific pain points.',
    signals: 'Identify industry-specific buying signals or triggers relevant to the prospect.',
    targetquestion: 'Craft a question that challenges the prospect\'s current approach based on their industry.',
    CTAoffer: 'Customize the offer based on campaign angle or A/B test variant.',
    recentaction: 'Find recent company news: funding, hiring, product launches, partnerships.',
    casestudyliner: 'Match to most relevant case study based on industry, size, or challenge similarity.'
  };

  return instructions[variableName] || 'Research and customize based on prospect data.';
}
