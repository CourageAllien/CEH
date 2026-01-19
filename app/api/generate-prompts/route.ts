import { NextRequest, NextResponse } from 'next/server';
import { generatePromptsWithClaude } from '@/lib/claude';
import { getPromptGeneratorPrompt, BusinessContext } from '@/lib/prompts/prompt-generator';
import { parseJSON, sanitizeInput } from '@/lib/utils';

export interface PromptGeneratorRequest {
  variableType: string;
  businessContext?: BusinessContext;
}

export interface PromptGeneratorResponse {
  prompt: string;
  inputVariables: string[];
  outputFormat: string;
  exampleOutput?: string;
  forbiddenPhrases?: string[];
}

export async function POST(request: NextRequest) {
  try {
    const body: PromptGeneratorRequest = await request.json();

    // Validate required fields
    if (!body.variableType) {
      return NextResponse.json(
        { error: 'Missing required field: variableType' },
        { status: 400 }
      );
    }

    // Sanitize business context if provided
    const sanitizedContext: BusinessContext | undefined = body.businessContext
      ? {
          clientName: sanitizeInput(body.businessContext.clientName),
          typicalResults: body.businessContext.typicalResults.map(sanitizeInput),
          typicalClients: body.businessContext.typicalClients.map(sanitizeInput),
          challengesSolved: body.businessContext.challengesSolved.map(sanitizeInput),
        }
      : undefined;

    // Generate prompt
    const prompt = getPromptGeneratorPrompt(
      sanitizeInput(body.variableType),
      sanitizedContext
    );

    // Call Claude API
    const response = await generatePromptsWithClaude(prompt);

    // Parse response
    const parsedResponse = parseJSON<PromptGeneratorResponse>(response);

    if (!parsedResponse) {
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    return NextResponse.json(parsedResponse);
  } catch (error) {
    console.error('Prompt generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate prompt' },
      { status: 500 }
    );
  }
}
