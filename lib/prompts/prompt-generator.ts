import { PROMPT_TYPES } from '@/constants/rules';

export interface BusinessContext {
  clientName: string;
  typicalResults: string[];
  typicalClients: string[];
  challengesSolved: string[];
}

export function getPromptGeneratorPrompt(
  variableType: string,
  businessContext?: BusinessContext
): string {
  const promptTypeInfo = PROMPT_TYPES[variableType as keyof typeof PROMPT_TYPES] as {
    purpose: string;
    outputFormat: string;
    lookFor?: string[];
    requirement?: string;
    template?: string;
    matchCriteria?: string;
  } | undefined;

  return `You are an expert at creating AI prompts for cold email personalization. Generate a complete, production-ready prompt for the "${variableType}" variable.

## VARIABLE TYPE: ${variableType}
${promptTypeInfo ? `
Purpose: ${promptTypeInfo.purpose}
Output Format: ${promptTypeInfo.outputFormat}
${promptTypeInfo.lookFor ? `Look For: ${promptTypeInfo.lookFor.join(', ')}` : ''}
${promptTypeInfo.requirement ? `Requirement: ${promptTypeInfo.requirement}` : ''}
${promptTypeInfo.template ? `Template: ${promptTypeInfo.template}` : ''}
` : ''}

${businessContext ? `
## BUSINESS CONTEXT
Client Name: ${businessContext.clientName}
Typical Results: ${businessContext.typicalResults.join(', ')}
Typical Clients: ${businessContext.typicalClients.join(', ')}
Challenges Solved: ${businessContext.challengesSolved.join(', ')}
` : ''}

## REQUIRED INPUT BLOCK (ALWAYS INCLUDE IN OUTPUT PROMPT)
The generated prompt MUST include these input variables:
- Company Description: {{description}}
- Company Website: {{website}}
- Job Title: {{title}}

## PROMPT TEMPLATE STRUCTURE
Create a prompt following this exact structure:

1. **Context Setup** - What you're researching and campaign goal
2. **Your Task** - Clear objective to fill in the specific variable
3. **Information to Analyze** - The fixed input block above
4. **What to Look For** - Specific signals/data points organized by category
5. **Where to Find This Information** - Specific sections, pages, language patterns
6. **Output Format** - Exact structure, word/character limits, plain text requirement
7. **Example Outputs** - 3 diverse examples with full input/output
8. **Quality Guidelines** - Specific do's and don'ts
9. **Absolutely Forbidden Phrases** - List of generic/AI-sounding phrases to avoid
10. **Fallback Strategy** - What to do if data is missing

## OUTPUT FORMAT
Return the complete prompt as a JSON object:
{
  "prompt": "The complete prompt text ready to use",
  "inputVariables": ["description", "website", "title"],
  "outputFormat": "Description of expected output format",
  "exampleOutput": "One example of good output",
  "forbiddenPhrases": ["phrase1", "phrase2", "phrase3"]
}

## QUALITY REQUIREMENTS
- Prompt must be specific and actionable
- Include concrete examples, not abstract descriptions
- Forbidden phrases should prevent AI-sounding output
- Fallback strategy ensures graceful degradation
- Output format must be clearly specified with limits

Generate the complete prompt now.`;
}

export function getFirstLinePromptTemplate(): string {
  return `# Prompt for {{firstline}}

## Context Setup
You are researching a prospect to write a personalized cold email opening line. The goal is to create a genuine, specific observation that shows you've done your homework.

## Your Task
Create a personalized first line for a cold email that references something specific about the prospect or their company. This line should feel genuine, not generic.

## Information to Analyze:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

## What to Look For:

### Company Level
- Recent funding announcements
- New product launches
- Partnerships or acquisitions
- Awards or recognition
- Company milestones (anniversaries, growth metrics)
- Unique company culture or values

### Individual Level
- Recent LinkedIn posts or articles
- Podcast appearances
- Speaking engagements
- Career moves or promotions
- Published content or thought leadership

## Where to Find This Information:
- Company "About" or "News" page
- LinkedIn company page and individual profile
- Recent press releases
- Industry publications
- Podcast directories

## Output Format:
- Single sentence, maximum 12 words
- Plain text only, no formatting
- Must reference something SPECIFIC, not general
- Should feel like a genuine observation

## Example Outputs:

### Example 1:
**Company:** TechCorp (B2B SaaS)
**Website:** techcorp.com
**Title:** VP of Sales
**Description:** AI-powered sales intelligence platform

**Output:** Saw TechCorp hit 500 customers - impressive growth milestone.

### Example 2:
**Company:** GreenLeaf Consulting
**Website:** greenleaf.co
**Title:** Founder
**Description:** Sustainability consulting for enterprise

**Output:** Your carbon-neutral certification approach is refreshingly practical.

### Example 3:
**Company:** DataFlow Inc
**Website:** dataflow.io
**Title:** CTO
**Description:** Real-time data pipeline solutions

**Output:** The Kafka migration case study was genuinely insightful.

## Quality Guidelines:
- Reference something the prospect would recognize
- Sound like a human who actually researched them
- Be specific enough that it couldn't apply to anyone else
- Keep it brief - this is just the opening

## ABSOLUTELY FORBIDDEN PHRASES:
- "I hope this email finds you well"
- "I came across your profile"
- "I was impressed by your company"
- "I noticed you work at [company]"
- "Your company caught my attention"
- "I've been following your work"

## Fallback Strategy:
If no specific, recent information is available:
1. Reference something unique about their business model
2. Mention a specific page or feature on their website
3. Note their position in the market or approach to their industry
4. If truly nothing specific, return: "NEEDS_MANUAL_RESEARCH"`;
}

export function getCaseStudyPromptTemplate(businessContext: BusinessContext): string {
  return `# Prompt for {{casestudyliner}}

## Context Setup
You are matching a prospect to the most relevant case study from our client portfolio. The goal is to reference a similar company that achieved results the prospect would care about.

## Your Task
Select the best-matching case study and create a single-sentence reference that shows relevance without being salesy.

## Information to Analyze:
Company Description: {{description}}
Company Website: {{website}}
Job Title: {{title}}

## Available Case Studies:
${businessContext.typicalClients.map((client, i) => 
  `${i + 1}. ${client} - ${businessContext.typicalResults[i] || 'Achieved significant results'}`
).join('\n')}

## Matching Criteria (in order of importance):
1. Similar challenges or pain points
2. Similar company size or stage
3. Similar industry or market
4. Similar role of decision maker

## Output Format:
Single sentence using this template:
"Our client, [COMPANY NAME], a [SUMMARIZED SPACE], [RESULT ACHIEVED] using ${businessContext.clientName}."

Maximum 25 words. Plain text only.

## Example Outputs:

### Example 1:
**Prospect:** B2B SaaS, Series A, 50 employees
**Output:** Our client, ScaleUp Inc, a B2B software company, doubled their outbound meetings in 60 days using ${businessContext.clientName}.

### Example 2:
**Prospect:** Marketing agency, 20 employees
**Output:** Our client, GrowthLab, a boutique agency, added $40K MRR from cold outreach using ${businessContext.clientName}.

### Example 3:
**Prospect:** Enterprise, Fortune 500
**Output:** Our client, TechGiant division, an enterprise team, cut prospecting time by 70% using ${businessContext.clientName}.

## Quality Guidelines:
- Match on CHALLENGE similarity, not just industry
- Use specific numbers when available
- Keep the company description brief (3-5 words)
- Result should be concrete and believable

## ABSOLUTELY FORBIDDEN:
- "Similar to you..."
- "Just like your company..."
- Vague results like "improved performance"
- Multiple case studies in one line
- Overly promotional language

## Fallback Strategy:
If no case study is a good match:
1. Use the most generally applicable result
2. Keep the company description very broad
3. Focus on the universal benefit
4. If truly no fit, return: "NO_MATCHING_CASE_STUDY"`;
}
