import { NextRequest, NextResponse } from 'next/server';
import { systemPrompt, AssistantMessage } from '@/config/assistant-knowledge';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Best free models for Portuguese customer support (in order of preference)
// Meta Llama 3.3 70B - Supports Portuguese, optimized for dialogue
// Google Gemma 3 27B - Good instruction following
// Mistral Small 3.1 - Fast and capable
const FREE_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json() as { messages: AssistantMessage[] };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    if (!OPENROUTER_API_KEY) {
      console.error('OPENROUTER_API_KEY not configured');
      return NextResponse.json(
        { error: 'OpenRouter API key not configured. Please add OPENROUTER_API_KEY to your .env file.' },
        { status: 500 }
      );
    }

    // Prepare messages with system prompt
    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    ];

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://chegou-entrega.com',
        'X-Title': 'Chegou Entrega - Assistente Luna'
      },
      body: JSON.stringify({
        model: FREE_MODEL,
        messages: fullMessages,
        max_tokens: 1000,
        temperature: 0.7,
        top_p: 0.9
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenRouter API Error:', response.status, errorData);

      // Try to parse error for more details
      try {
        const errorJson = JSON.parse(errorData);
        return NextResponse.json(
          {
            error: errorJson.error?.message || 'Failed to get response from AI',
            details: errorJson.error
          },
          { status: response.status }
        );
      } catch {
        return NextResponse.json(
          { error: 'Failed to get response from AI', details: errorData },
          { status: response.status }
        );
      }
    }

    const data = await response.json();
    const assistantMessage = data.choices?.[0]?.message?.content ||
      'Desculpe, não consegui processar sua mensagem. Tente novamente!';

    return NextResponse.json({
      message: assistantMessage,
      usage: data.usage,
      model: FREE_MODEL
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
