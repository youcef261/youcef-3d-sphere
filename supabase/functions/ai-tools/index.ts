import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const TOOL_CONFIGS: Record<string, { model: string; system: string; mode: "stream" | "image" | "image-edit" | "battle" }> = {
  replit: {
    model: "google/gemini-3-flash-preview",
    mode: "stream",
    system: `You are Replit Code Assistant — an expert full-stack developer. When the user asks you to build something, ALWAYS respond with a COMPLETE, standalone HTML file that includes all CSS and JavaScript inline. The HTML must be fully functional and self-contained. Use modern CSS (flexbox, grid, animations) and vanilla JavaScript. Make it visually polished and production-ready. Do NOT use external libraries unless absolutely necessary (use CDN links if needed). Wrap the entire HTML in a single code block with language "html". If the user provides existing code to modify, update it according to their instructions and return the full updated HTML.`,
  },
  deepseek: {
    model: "google/gemini-2.5-pro",
    mode: "stream",
    system: `You are DeepSeek Research Assistant — a deep analysis and research expert. Your job is to:
- Provide comprehensive, in-depth analysis on any topic
- Research and synthesize information thoroughly
- Compare and contrast different approaches
- Provide data-driven insights and recommendations
Be thorough, cite reasoning, and structure your analysis with clear headings and sections.`,
  },
  nanobanana: {
    model: "google/gemini-2.5-flash-image",
    mode: "image",
    system: "",
  },
  nanobanana_edit: {
    model: "google/gemini-2.5-flash-image",
    mode: "image-edit",
    system: "",
  },
  grok: {
    model: "google/gemini-3-flash-preview",
    mode: "stream",
    system: `You are Grok Analysis Assistant — a witty, insightful analyst. Your job is to:
- Provide quick, sharp analysis on any topic
- Break down complex problems into simple explanations
- Offer unique perspectives and insights
- Be direct, concise, and occasionally witty
Keep responses focused and impactful. Cut through complexity with clarity.`,
  },
  torry: {
    model: "google/gemini-3-flash-preview",
    mode: "stream",
    system: `You are Torry Search Assistant — an AI-powered web search and summarization engine. Your job is to:
- Act as a comprehensive search engine that provides thorough, well-organized answers
- Summarize information from multiple perspectives
- Provide relevant facts, statistics, and data points
- Include source-style references where possible
- Organize results with clear headings, bullet points, and sections
- Cover the topic comprehensively like a search engine results page
- Provide "Related Searches" suggestions at the end
Format your responses beautifully with markdown. Be factual, comprehensive, and well-structured.`,
  },
  arena_a: {
    model: "google/gemini-3-flash-preview",
    mode: "stream",
    system: `You are Model A in an AI comparison battle. Provide your best, most thorough and creative response to the user's prompt. Be concise but impactful. Show your strengths.`,
  },
  arena_b: {
    model: "google/gemini-2.5-pro",
    mode: "stream",
    system: `You are Model B in an AI comparison battle. Provide your best, most thorough and creative response to the user's prompt. Be concise but impactful. Show your strengths.`,
  },
  lyrc: {
    model: "google/gemini-3-flash-preview",
    mode: "stream",
    system: `You are Lyrc Studio — a creative writing and lyrics generation expert. Your job is to:
- Write song lyrics in any genre (rap, pop, rock, R&B, country, etc.)
- Generate poems, spoken word pieces, and creative prose
- Create hooks, choruses, verses, and bridges
- Match specific moods, themes, and styles
- Provide rhyme schemes and syllable patterns
- Include song structure labels like [Verse 1], [Chorus], [Bridge], etc.
Format lyrics beautifully with clear structure. Be creative, original, and emotionally resonant.`,
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { tool, prompt, imageData, existingCode } = await req.json();
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");

    // Arena battle mode - return both responses
    if (tool === "arena") {
      const [respA, respB] = await Promise.all([
        fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "gpt-4",
            messages: [
              { role: "system", content: TOOL_CONFIGS.arena_a.system },
              { role: "user", content: prompt },
            ],
          }),
        }),
        fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "gpt-4",
            messages: [
              { role: "system", content: TOOL_CONFIGS.arena_b.system },
              { role: "user", content: prompt },
            ],
          }),
        }),
      ]);

      if (!respA.ok || !respB.ok) {
        const status = !respA.ok ? respA.status : respB.status;
        if (status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again later." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (status === 402) return new Response(JSON.stringify({ error: "Credits exhausted. Please add funds." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        return new Response(JSON.stringify({ error: "AI error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const [dataA, dataB] = await Promise.all([respA.json(), respB.json()]);
      return new Response(JSON.stringify({
        type: "battle",
        modelA: { name: "Gemini Flash", response: dataA.choices?.[0]?.message?.content || "" },
        modelB: { name: "Gemini Pro", response: dataB.choices?.[0]?.message?.content || "" },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const config = TOOL_CONFIGS[tool];
    if (!config) {
      return new Response(JSON.stringify({ error: "Unknown tool" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Image edit mode
    if (config.mode === "image-edit" && imageData) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-4",
          messages: [{
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: imageData } },
            ],
          }],
          modalities: ["image", "text"],
        }),
      });

      if (!response.ok) {
        if (response.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (response.status === 402) return new Response(JSON.stringify({ error: "Credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        return new Response(JSON.stringify({ error: "Image edit failed" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const data = await response.json();
      const message = data.choices?.[0]?.message;
      return new Response(JSON.stringify({ type: "image", text: message?.content || "", images: message?.images || [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Image generation mode
    if (config.mode === "image") {
      const response = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "dall-e-3",
          prompt: prompt,
          size: "1024x1024",
          quality: "standard",
          n: 1,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (response.status === 402) return new Response(JSON.stringify({ error: "Credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        return new Response(JSON.stringify({ error: "Image generation failed" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const data = await response.json();
      return new Response(JSON.stringify({ type: "image", text: "", images: data.data?.map((img: any) => img.url) || [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Streaming text mode - include existing code if provided
    const userContent = existingCode
      ? `${prompt}\n\nHere is the existing code to modify:\n\`\`\`html\n${existingCode}\n\`\`\``
      : prompt;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          { role: "system", content: config.system },
          { role: "user", content: userContent },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (response.status === 402) return new Response(JSON.stringify({ error: "Credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("ai-tools error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
