import Anthropic from '@anthropic-ai/sdk';

function getAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not set. Please add it to your .env.local file.');
  }
  
  return new Anthropic({
    apiKey,
  });
}

export async function generateWithClaude(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 4096
): Promise<string> {
  const anthropic = getAnthropicClient();
  
  try {
    console.log('Calling Claude API with model: claude-sonnet-4-20250514');
    
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
      system: systemPrompt,
    });

    console.log('Claude API response received, stop_reason:', message.stop_reason);

    const textContent = message.content.find(block => block.type === 'text');
    if (textContent && textContent.type === 'text') {
      return textContent.text;
    }

    throw new Error('No text content in response');
  } catch (error) {
    console.error('Claude API error details:', error);
    
    if (error instanceof Anthropic.APIError) {
      throw new Error(`Claude API error (${error.status}): ${error.message}`);
    }
    
    throw error;
  }
}

export async function generateEmailsWithClaude(prompt: string): Promise<string> {
  return generateWithClaude(
    'You are an expert cold email copywriter. Always respond with valid JSON.',
    prompt,
    8192
  );
}

export async function generateVariablesWithClaude(prompt: string): Promise<string> {
  return generateWithClaude(
    'You are an expert at analyzing cold emails for personalization variables. Always respond with valid JSON.',
    prompt,
    4096
  );
}

export async function generatePromptsWithClaude(prompt: string): Promise<string> {
  return generateWithClaude(
    'You are an expert at creating AI prompts for cold email personalization. Always respond with valid JSON.',
    prompt,
    4096
  );
}

export async function generateSpintaxWithClaude(prompt: string): Promise<string> {
  return generateWithClaude(
    'You are an expert at creating email spintax for deliverability. Always respond with valid JSON.',
    prompt,
    4096
  );
}
