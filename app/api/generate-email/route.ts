import { NextRequest, NextResponse } from 'next/server';
import { generateEmailsWithClaude } from '@/lib/claude';
import { EMAIL_STYLES } from '@/constants/styles';

export interface EmailGeneratorRequest {
  targetProspectWebsite: string;
  yourWebsite: string;
  emailStyle: number;
  whatYouDo: string;
  whatYouPitch: string;
  // Optional - if provided from testpage, use them; otherwise AI will infer
  whoFor?: string;
  howYouDoIt?: string;
  problemsYouSolve?: string;
  proofResults?: string;
  benefit?: string;
  attachedDocContent?: string;
}

export interface EmailVariant {
  clean: string;
  raw: string;
}

export interface EmailGeneratorResponse {
  step1: {
    A: EmailVariant;
    B: EmailVariant;
    C: EmailVariant;
    D: EmailVariant;
    E: EmailVariant;
    F: EmailVariant;
  };
  step2: {
    A: EmailVariant;
    B: EmailVariant;
  };
  variables: string[];
  metadata: {
    style: string;
    styleNumber: number;
    generatedAt: string;
  };
}

function truncateContent(content: string, maxChars: number = 5000): string {
  if (content.length <= maxChars) return content;
  return content.substring(0, maxChars) + '\n\n[Document truncated - showing first ' + maxChars + ' characters]';
}

function buildPrompt(body: EmailGeneratorRequest, style: typeof EMAIL_STYLES[1]): string {
  // Check if user provided the 6 questions or if AI needs to infer them
  const hasManualInputs = body.whoFor || body.howYouDoIt || body.problemsYouSolve || body.proofResults || body.benefit;
  
  // Truncate attached document content to prevent token limit errors
  const truncatedDocContent = body.attachedDocContent 
    ? truncateContent(body.attachedDocContent, 5000) 
    : undefined;
  
  const frameworkSection = hasManualInputs ? `
## THE 6 QUESTIONS FRAMEWORK (User Provided)
1. What They Do: ${body.whatYouDo}
2. Who They Do It For: ${body.whoFor || 'Infer from context'}
3. How They Do It: ${body.howYouDoIt || 'Infer from context'}
4. Problems They Solve: ${body.problemsYouSolve || 'Infer from context'}
5. Proof/Results: ${body.proofResults || 'Infer from context'}
6. Benefit: ${body.benefit || 'Infer from context'}
` : `
## THE 6 QUESTIONS FRAMEWORK (AI Must Analyze and Infer)
Based on the information provided, you MUST first analyze and determine:

1. **What They Do**: "${body.whatYouDo}" - Use this directly
2. **Who They Do It For**: Analyze the pitch and what they do to infer the ideal customer profile (ICP). Be specific about the type of company/person and their situation.
3. **How They Do It**: Based on what they do and pitch, infer the mechanism/process they likely use.
4. **Problems They Solve**: Think about what problems their target customers face that this solution addresses.
5. **Proof/Results**: Create realistic, specific-sounding results that would be believable for this type of service.
6. **Benefit**: What's the real ROI or transformation the customer gets?

Use these inferred answers to write compelling, specific emails.
`;

  return `You are an expert cold email copywriter. Your task is to generate 8 cold email variants.

## CRITICAL: UNDERSTAND THE TWO PARTIES

### THE SENDER (Who is sending the email):
- Sender's Website: ${body.yourWebsite}
- What the SENDER does: ${body.whatYouDo}
- What the SENDER is pitching: ${body.whatYouPitch}

### THE RECIPIENT/TARGET PROSPECT (Who will receive the email):
- Target Prospect's Website: ${body.targetProspectWebsite}
- The attached documents contain information ABOUT THE TARGET PROSPECT
${truncatedDocContent ? `- Target Prospect Context from Documents:\n${truncatedDocContent}\n` : ''}

## VERY IMPORTANT DISTINCTION:
- The {{firstline}} variable is a COMPLIMENT or OBSERVATION about the TARGET PROSPECT (${body.targetProspectWebsite}), NOT about the sender
- The email body pitches the SENDER's service (${body.yourWebsite}) TO the target prospect
- Example: "Love [TARGET PROSPECT'S] focus on X" - this should reference something specific about the TARGET PROSPECT's business

## STYLE TO USE: ${style.name}
Traits: ${style.traits.join(', ')}
Opening Style: ${style.openingStyle}
CTA Style: ${style.ctaStyle}

${frameworkSection}

## CRITICAL: EMAIL STRUCTURE REQUIREMENTS

You MUST generate emails in BOTH clean (personalized with real names/content) and raw (with {{variables}}) formats.

### VARIABLES TO USE IN RAW FORMAT:
- {{first_name}} - The TARGET PROSPECT's first name (person receiving the email)
- {{firstline}} - A personalized COMPLIMENT or OBSERVATION about the TARGET PROSPECT's company/work (NOT about the sender). Max 12 words. Example: "Love [Target Company]'s focus on authentic relationships for wealth advisors—that resonates."
- {{targettitle}} - The TARGET PROSPECT's job title/role category (e.g., "advisors", "founders", "revenue leaders")
- {{howbulletpoints}} - 3 bullet points showing how the SENDER can help the TARGET PROSPECT
- {{signals}} - Unconventional signals the SENDER uses to find prospects like the TARGET
- {{targetquestion}} - A challenging question about the TARGET PROSPECT's current approach
- {{CTAoffer}} - A soft CTA question for the TARGET PROSPECT

### REMEMBER:
- {{firstline}} = Something specific and positive about the TARGET PROSPECT (from their website/docs)
- The pitch = What the SENDER offers to help the TARGET PROSPECT

## EXACT EMAIL TEMPLATES TO FOLLOW:

### Step 1 Variant A (Bullet Points - Observation Led)
CLEAN FORMAT EXAMPLE (notice: firstline is about TARGET PROSPECT, pitch is from SENDER):
Hi Kobe,
Love Poseidon's focus on "authentic relationships" for wealth advisors—that resonates. [THIS IS ABOUT THE TARGET PROSPECT]
But scaling authentic outreach is the challenge. Most advisors can't personally research hundreds of prospects monthly.
Our cold email systems solve this: [THIS IS THE SENDER'S PITCH]
• Auto-identify prospects showing buying signals 
• Personalize outreach at scale
• 20-40 qualified monthly leads within 30 days
No results, no pay. Open to learning more?

RAW FORMAT:
Hi {{first_name}},
{{firstline}}
But scaling authentic outreach is the challenge. Most {{targettitle}} can't personally research hundreds of prospects monthly. Our cold email systems solve this:
{{howbulletpoints}}
No results, no pay. Open to learning more?

### Step 1 Variant B (Bullet Points - Trust Led)
CLEAN FORMAT: Similar structure, different angle focusing on trust-building and consistent prospect flow
RAW FORMAT:
Hi {{first_name}}, {{firstline}}
But trust-building requires consistent prospect flow, right?
We automate the top-of-funnel so {{targettitle}} focus on relationships:
{{howbulletpoints}}
Zero upfront investment—trial basis only.
Open to exploring?

### Step 1 Variant C (Personalized - Competitive)
CLEAN FORMAT: Focus on competitor data and unconventional signals
RAW FORMAT:
{{first_name}} - {{firstline}}.
Your competitors all use the same Apollo/ZoomInfo data to target {{targettitle}}—hitting identical prospects with identical messaging.
We build AI decision systems that identify {{targettitle}} through unconventional signals your competitors miss: {{signals}}.
Worth exploring?

### Step 1 Variant D (Personalized - Challenge)
CLEAN FORMAT: Lead with a challenging question
RAW FORMAT:
{{first_name}} - {{firstline}}
Question: {{targetquestion}}
We extract behavioral signals from sales calls, prospect websites, and workflows to predict customer success probability. Spots revenue opportunities competitors miss.
Open to learning more?

### Step 1 Variant E (Direct - Pain Solution)
CLEAN FORMAT: Direct approach about the scaling challenge
RAW FORMAT:
Hi {{first_name}}, Scaling authentic outreach is the challenge most {{targettitle}} face. You can't personally research and reach hundreds of prospects monthly.
Our cold email systems auto-identify prospects showing buying signals and deliver 20-40 qualified monthly leads within 30 days without losing authenticity.
No results, no pay.
Open to a quick conversation?

### Step 1 Variant F (Short - Exploratory)
CLEAN FORMAT: Very short, just firstline and a soft CTA question
RAW FORMAT:
{{first_name}} - {{firstline}}.
{{CTAoffer}}?

### Step 2 Variant A (Value Restate - Follow-up)
CLEAN FORMAT: Follow-up restating value proposition
RAW FORMAT:
Hi {{first_name}},
Most advisors struggle with consistent lead flow. They're great at closing but spend too much time prospecting.
We handle the outreach—you handle the relationships. 20-40 qualified leads monthly, delivered on autopilot. No upfront cost, no long-term commitment. Just results.
Worth a 15-minute conversation?

### Step 2 Variant B (Question-led - Follow-up)
CLEAN FORMAT: Follow-up leading with a question
RAW FORMAT:
Hi {{first_name}}, Quick question: what's your current monthly lead flow looking like?
We're helping advisors generate 20-40 qualified prospects monthly through automated outreach systems.
No cold calling, no manual prospecting. Trial basis only—no results, no pay.
Open to exploring how this could work for you?

## OUTPUT FORMAT (JSON):
{
  "step1": {
    "A": { "clean": "full clean email text", "raw": "full raw email with {{variables}}" },
    "B": { "clean": "...", "raw": "..." },
    "C": { "clean": "...", "raw": "..." },
    "D": { "clean": "...", "raw": "..." },
    "E": { "clean": "...", "raw": "..." },
    "F": { "clean": "...", "raw": "..." }
  },
  "step2": {
    "A": { "clean": "...", "raw": "..." },
    "B": { "clean": "...", "raw": "..." }
  },
  "variables": ["firstline", "targettitle", "howbulletpoints", "signals", "targetquestion", "CTAoffer"]
}

## CRITICAL RULES:
1. **MOST IMPORTANT**: The {{firstline}} must be about the TARGET PROSPECT (${body.targetProspectWebsite}), NOT about the sender. Read the attached documents to find something specific to compliment about the target prospect.
2. Clean format: Use fictional but realistic first names (Kobe, Jennifer, Joe, Jed, Barry, etc.)
3. Clean format: Write actual personalized firstlines based on the TARGET PROSPECT's website/documents
4. Clean format: Write actual bullet points with specific outcomes from the SENDER's perspective
5. Clean format: Replace {{targettitle}} with the TARGET PROSPECT's role category
6. Raw format: Use exact variable syntax {{variable_name}} as shown
7. Keep ALL emails under 80 words
8. NO generic phrases like "I hope this email finds you well"
9. CTAs should be soft questions: "Open to learning more?", "Worth exploring?", "Open to a quick conversation?"
10. Every email should sound human, specific, and conversational
11. The SENDER (${body.yourWebsite}) is pitching their service TO the TARGET PROSPECT (${body.targetProspectWebsite})

Generate all 8 email variants now in the exact JSON format specified.`;
}

function parseResponse(response: string): EmailGeneratorResponse | null {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate structure
      if (parsed.step1 && parsed.step2) {
        return {
          step1: parsed.step1,
          step2: parsed.step2,
          variables: parsed.variables || ['firstline', 'targettitle', 'howbulletpoints', 'signals', 'targetquestion', 'CTAoffer'],
          metadata: {
            style: '',
            styleNumber: 0,
            generatedAt: new Date().toISOString()
          }
        };
      }
    }
    return null;
  } catch {
    console.error('Failed to parse response:', response.substring(0, 500));
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: EmailGeneratorRequest = await request.json();

    // Validate required fields
    if (!body.targetProspectWebsite || !body.yourWebsite || !body.whatYouDo || !body.whatYouPitch) {
      return NextResponse.json(
        { error: 'Missing required fields: targetProspectWebsite, yourWebsite, whatYouDo, whatYouPitch' },
        { status: 400 }
      );
    }

    const styleNumber = body.emailStyle || 1;
    const style = EMAIL_STYLES[styleNumber] || EMAIL_STYLES[1];
    
    // Build prompt
    const prompt = buildPrompt(body, style);

    // Call Claude API
    let response: string;
    try {
      response = await generateEmailsWithClaude(prompt);
    } catch (apiError) {
      console.error('Claude API error:', apiError);
      const errorMessage = apiError instanceof Error ? apiError.message : 'Unknown API error';
      return NextResponse.json(
        { error: `Claude API error: ${errorMessage}` },
        { status: 500 }
      );
    }

    // Parse response
    const parsedResponse = parseResponse(response);

    if (!parsedResponse) {
      console.error('Parse failed. Raw response:', response.substring(0, 1000));
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    // Add metadata
    parsedResponse.metadata = {
      style: style.name,
      styleNumber: styleNumber,
      generatedAt: new Date().toISOString()
    };

    return NextResponse.json(parsedResponse);
  } catch (error) {
    console.error('Email generation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to generate emails: ${errorMessage}` },
      { status: 500 }
    );
  }
}
