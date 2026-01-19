import { NextRequest, NextResponse } from 'next/server';
import { generateVariablesWithClaude } from '@/lib/claude';
import { getVariableGeneratorPrompt } from '@/lib/prompts/variable-generator';
import { parseJSON, sanitizeInput } from '@/lib/utils';

export interface VariableGeneratorRequest {
  cleanEmail: string;
}

export interface Variable {
  name: string;
  category: 'personalization' | 'segmentation' | 'offer';
  description: string;
  originalText: string;
  effort: 'High' | 'Low';
  instructions: string;
}

export interface VariableGeneratorResponse {
  rawTemplate: string;
  variables: Variable[];
  csvHeaders: string[];
}

export async function POST(request: NextRequest) {
  try {
    const body: VariableGeneratorRequest = await request.json();

    // Validate required fields
    if (!body.cleanEmail) {
      return NextResponse.json(
        { error: 'Missing required field: cleanEmail' },
        { status: 400 }
      );
    }

    // Generate prompt
    const prompt = getVariableGeneratorPrompt(sanitizeInput(body.cleanEmail));

    // Call Claude API
    const response = await generateVariablesWithClaude(prompt);

    // Parse response
    const parsedResponse = parseJSON<VariableGeneratorResponse>(response);

    if (!parsedResponse) {
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    return NextResponse.json(parsedResponse);
  } catch (error) {
    console.error('Variable generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate variables' },
      { status: 500 }
    );
  }
}
