import { NextRequest, NextResponse } from 'next/server';
import { generateEmailsWithClaude } from '@/lib/claude';
import { EMAIL_STYLES } from '@/constants/styles';

interface EditEmailsRequest {
  targetProspectWebsite: string;
  yourWebsite: string;
  emailStyle: number;
  emailsToEdit: string;
}

interface EditedEmail {
  original: string;
  edited: string;
  changes: string[];
}

interface EditEmailsResponse {
  editedEmails: EditedEmail[];
  metadata: {
    style: string;
    styleNumber: number;
    totalEmails: number;
    editedAt: string;
  };
}

function buildEditPrompt(body: EditEmailsRequest, style: typeof EMAIL_STYLES[1]): string {
  return `You are an expert cold email editor. Your task is to edit the provided emails to follow cold email best practices.

## CONTEXT

### THE SENDER (Who is sending the email):
- Sender's Website: ${body.yourWebsite}

### THE RECIPIENT/TARGET PROSPECT (Who will receive the email):
- Target Prospect's Website: ${body.targetProspectWebsite}

## STYLE TO APPLY: ${style.name}
Traits: ${style.traits.join(', ')}
Opening Style: ${style.openingStyle}
CTA Style: ${style.ctaStyle}

## COLD EMAIL RULES TO ENFORCE

### MUST DO:
1. Keep emails under 80 words total
2. Use soft, question-based CTAs like "Open to learning more?", "Worth exploring?", "Open to a quick conversation?"
3. Make emails sound human, specific, and conversational
4. Use simple, direct language
5. Focus on the prospect's potential problems/needs
6. Lead with value or observation, not self-introduction
7. Keep paragraphs short (1-2 sentences max)
8. Preserve any personalization variables like {{first_name}}, {{firstline}}, etc.

### MUST AVOID:
1. "I hope this email finds you well"
2. "My name is..." or "I'm reaching out because..."
3. "I wanted to..." or "I'd like to..."
4. Long paragraphs or walls of text
5. Multiple CTAs in one email
6. Pushy or salesy language
7. Generic compliments that could apply to anyone
8. Corporate jargon like "leverage", "synergy", "optimize", "holistic"
9. Asking for "15-30 minutes of your time"
10. "Best regards", "Kind regards" - just use no signoff or a simple name
11. Exclamation points (except sparingly)
12. "We are a leading provider of..." type intros

### STRUCTURE GUIDELINES:
- Line 1: Personalized hook or observation (about THEM, not you)
- Line 2-3: Bridge to their problem/challenge
- Line 4-5: Your value prop (brief, specific outcomes)
- Line 6: Soft CTA question

### BULLET POINT REQUIREMENT:
- At least ONE of the edited emails MUST use a bullet point format
- If there's only 1 email: convert it to use bullet points
- If there are 2 emails: convert at least 1 to use bullet points
- If there are 3+ emails: convert at least 1 to use bullet points
- Bullet points should highlight key benefits or outcomes (use • symbol)
- Example bullet point structure:
  Hi {{first_name}},
  [Opening observation]
  [Bridge to problem]
  We solve this with:
  • [Benefit 1]
  • [Benefit 2]
  • [Benefit 3]
  [Soft CTA]

## EMAILS TO EDIT:

${body.emailsToEdit}

## OUTPUT FORMAT (JSON):
{
  "editedEmails": [
    {
      "original": "the original email text",
      "edited": "the edited/improved email",
      "changes": ["list of specific changes made", "another change", "etc"]
    }
  ]
}

For each email provided:
1. Identify what violates cold email best practices
2. Rewrite it following the rules above
3. Keep the core message/intent but make it more effective
4. List the specific changes you made

If an email already follows best practices, still include it with minimal changes and note "Already follows best practices - minor refinements only" in changes.

Output valid JSON only. Edit all emails provided.`;
}

function parseEditResponse(response: string): EditedEmail[] | null {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      if (parsed.editedEmails && Array.isArray(parsed.editedEmails)) {
        return parsed.editedEmails;
      }
    }
    return null;
  } catch {
    console.error('Failed to parse edit response:', response.substring(0, 500));
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: EditEmailsRequest = await request.json();

    // Validate required fields
    if (!body.targetProspectWebsite || !body.yourWebsite || !body.emailsToEdit?.trim()) {
      return NextResponse.json(
        { error: 'Missing required fields: targetProspectWebsite, yourWebsite, emailsToEdit' },
        { status: 400 }
      );
    }

    const styleNumber = body.emailStyle || 1;
    const style = EMAIL_STYLES[styleNumber] || EMAIL_STYLES[1];
    
    // Build prompt
    const prompt = buildEditPrompt(body, style);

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
    const editedEmails = parseEditResponse(response);

    if (!editedEmails) {
      console.error('Parse failed. Raw response:', response.substring(0, 1000));
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    const result: EditEmailsResponse = {
      editedEmails,
      metadata: {
        style: style.name,
        styleNumber: styleNumber,
        totalEmails: editedEmails.length,
        editedAt: new Date().toISOString()
      }
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Email editing error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to edit emails: ${errorMessage}` },
      { status: 500 }
    );
  }
}
