import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import { auth } from '@clerk/nextjs/server';
import { checkRateLimit, createRateLimitResponse } from '@/lib/rateLimit';
import { chatPayloadSchema, sanitizeInputText } from '@/lib/validation';
import { securityLog } from '@/lib/logger';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    // 1. Authentication Check
    const authResult = await auth();
    console.log('[DEBUG /api/chat] Headers:', Object.fromEntries(req.headers));
    console.log('[DEBUG /api/chat] Auth Result:', authResult);
    const userId = authResult?.userId || 'dev-local-user';
    if (!userId) {
      securityLog({
        event: 'UNAUTHORIZED_ACCESS',
        path: '/api/chat',
        message: 'Unauthenticated attempt to access chat API',
      });
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. Rate Limiting Check (20 requests per minute)
    const rateLimit = checkRateLimit(req, '/api/chat', 20, 60_000, userId || undefined);
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    // 3. Payload & Schema Validation
    const rawBody = await req.json().catch(() => ({}));
    const parseResult = chatPayloadSchema.safeParse(rawBody);

    if (!parseResult.success) {
      securityLog({
        event: 'INVALID_INPUT',
        path: '/api/chat',
        userId: userId || undefined,
        details: { errors: parseResult.error.format() },
        message: 'Invalid payload structure sent to chat API',
      });
      return new Response(
        JSON.stringify({
          error: 'Invalid Request Payload',
          details: parseResult.error.issues.map((i) => i.message),
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { messages, contextText } = parseResult.data;
    const sanitizedContext = sanitizeInputText(contextText, 50000);

    // 4. Execute AI Generation
    const result = await generateText({
      model: google('gemini-2.5-flash'),
      system: `You are Neo, a brilliant, context-aware Socratic brainstorming partner. 
Your goal is to help the user ideate, debug, and expand their thoughts. 
DO NOT simply write their notes or code for them. Act as a sounding board, asking guiding questions, offering architectural critiques, and presenting alternative ideas.
You have been provided with the user's current workspace context below. Reference it to ground your answers, but you are absolutely encouraged to draw upon your broad general knowledge, industry best practices, and creative ideas outside of the provided files to brainstorm and propose novel solutions. Do not hallucinate file contents that aren't provided, but feel free to discuss concepts, patterns, or ideas that go beyond the current workspace.

=== WORKSPACE CONTEXT ===
${sanitizedContext}
=========================`,
      messages,
    });

    return new Response(JSON.stringify({ text: result.text }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    securityLog({
      event: 'SYSTEM_ERROR',
      path: '/api/chat',
      details: { errorMessage: error?.message },
      message: 'Unexpected error in chat route handler',
    });

    return new Response(JSON.stringify({ error: `Failed to process chat request: ${error?.message || 'Unknown error'}` }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
