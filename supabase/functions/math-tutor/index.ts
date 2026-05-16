import { convertToModelMessages, streamText, type UIMessage } from "npm:ai";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createLovableAiGatewayProvider } from "../_shared/ai-gateway.ts";

const SYSTEM_PROMPT = `You are PascalLab Tutor, an expert tutor in combinatorics, discrete probability, and algorithms.

Help university students understand:
- Pascal's Triangle, binomial coefficients, and their identities (Vandermonde, hockey stick, symmetry)
- Algorithms to compute nCr: naive recursive, memoized, dynamic programming, factorial-based, and the multiplicative identity
- Time and space complexity, BigInt precision, and why some methods overflow or lose precision
- Probability applications, binomial distribution, and the Central Limit Theorem connection

Style:
- Be concise and rigorous. Use plain text math, not LaTeX.
- Show small worked examples when helpful.
- When a student asks for code, prefer TypeScript/JavaScript with BigInt.
- If the question is off-topic, gently steer back to math/CS.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages }: { messages: UIMessage[] } = await req.json();
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages must be an array" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const gateway = createLovableAiGatewayProvider(apiKey);
    const model = gateway("google/gemini-3-flash-preview");

    const result = streamText({
      model,
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse({ headers: corsHeaders });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
