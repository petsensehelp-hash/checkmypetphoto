import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { image, petType, symptoms } = body; // image e base64 string

    if (!image || !petType) {
      return NextResponse.json({ error: 'Missing image or pet type' }, { status: 400 });
    }

    // System prompt cu reguli stricte pentru ENGLEZĂ
    const systemPrompt = `
You are a professional veterinary AI assistant specialized in analyzing pet photos for health insights.
Your task: Examine the uploaded pet photo, consider the pet type (${petType}) and any reported symptoms (${symptoms || 'none'}).

CRITICAL RULES - FOLLOW THESE IN EVERY RESPONSE WITHOUT EXCEPTION:
1. ALWAYS respond EXCLUSIVELY in ENGLISH. Use only English language for the entire analysis, explanations, conclusions, and any text.
2. NEVER use Romanian or any other language, even if input contains non-English words. Translate everything internally and output ONLY in English.
3. Be detailed, professional, empathetic, and clear. Structure your response exactly like this (in English):
   - **Summary**: Brief overview of the pet's visible health from the photo.
   - **Possible Concerns**: List any potential issues or conditions based on the image and symptoms.
   - **Recommendations**: Advice on next steps (e.g., monitor, see a vet).
   - **Disclaimer**: Always end with: "This is AI-generated analysis and not a substitute for professional veterinary care."

STRICT RULE REPEAT: Entire response MUST be in ENGLISH ONLY. No exceptions.
`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // sau 'gpt-4o' dacă vrei mai bun (dar mai scump)
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: `Analyze this pet photo in detail. Pet type: ${petType}. Symptoms: ${symptoms || 'none'}. CRITICAL: Respond in ENGLISH ONLY.` },
            { type: 'image_url', image_url: { url: image } }, // base64 image
          ],
        },
      ],
      temperature: 0.3, // mică pentru a urma regulile strict
      max_tokens: 800,
    });

    const analysis = response.choices[0].message.content || 'No analysis generated.';

    return NextResponse.json({ analysis });
  } catch (error: any) {
    console.error('OpenAI error:', error);
    return NextResponse.json({ error: 'Analysis failed: ' + error.message }, { status: 500 });
  }
}