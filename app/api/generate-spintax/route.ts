import { NextRequest, NextResponse } from 'next/server';
import { generateSpintaxWithClaude } from '@/lib/claude';
import { getSpintaxGeneratorPrompt, SpintaxLevel } from '@/lib/prompts/spintax-generator';
import { parseJSON, sanitizeInput } from '@/lib/utils';

export interface SpintaxGeneratorRequest {
  emailTemplate: string;
  level: SpintaxLevel;
}

export interface SpintaxBlock {
  original: string;
  spintax: string;
  options: string[];
}

export interface SpintaxGeneratorResponse {
  spintaxEmail: string;
  variationsCount: number;
  preservedElements: string[];
  spintaxBlocks?: SpintaxBlock[];
}

export async function POST(request: NextRequest) {
  try {
    const body: SpintaxGeneratorRequest = await request.json();

    // Validate required fields
    if (!body.emailTemplate || !body.level) {
      return NextResponse.json(
        { error: 'Missing required fields: emailTemplate and level' },
        { status: 400 }
      );
    }

    // Validate level
    if (!['light', 'medium', 'heavy'].includes(body.level)) {
      return NextResponse.json(
        { error: 'Invalid level. Must be light, medium, or heavy.' },
        { status: 400 }
      );
    }

    // Generate prompt
    const prompt = getSpintaxGeneratorPrompt(
      sanitizeInput(body.emailTemplate),
      body.level
    );

    // Call Claude API
    const response = await generateSpintaxWithClaude(prompt);

    // Parse response
    const parsedResponse = parseJSON<SpintaxGeneratorResponse>(response);

    if (!parsedResponse) {
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    return NextResponse.json(parsedResponse);
  } catch (error) {
    console.error('Spintax generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate spintax' },
      { status: 500 }
    );
  }
}
