import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to sanitize & parse JSON returned by LLMs
function parseJsonFromText(text: string) {
  try {
    return JSON.parse(text);
  } catch (e) {
    // Attempt markdown codeblock strip
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  }
}

// 1. API Endpoint: Generate Batch Posts
app.post('/api/generate-posts', async (req, res) => {
  try {
    const { input, tone = 'visionary', mode = 'auto-batch', customApiKey, customProvider } = req.body;

    if (!input || typeof input !== 'string' || !input.trim()) {
      return res.status(400).json({ error: 'Input text is required.' });
    }

    // System instruction for focused output: Hooks, Hashtags, Visual Prompt
    const systemInstruction = `You are an expert LinkedIn Content Strategist for Spatial Nomads and tech leaders.

Your task is to analyze the user's provided Content Feed (which includes title, summary, leadership takeaway, source, etc.).

Mode instruction: ${mode === 'single-article' ? 'Treat the entire input as ONE single Content Feed item and generate 1 post result.' : 'Analyze the input feed and identify all distinct topics/items. Generate 1 post result for EACH distinct topic/item.'}

Tone requirement: ${tone}.

For EACH item in the Content Feed, you MUST generate ONLY the following three components:
1. "hooks": Exactly 3 hook ideas specifically related to the content and context of the provided Content Feed (1 short, scroll-stopping sentence per hook: Hook 1 = Bold Claim, Hook 2 = Counter-Intuitive / Data-Driven, Hook 3 = Direct Question).
2. "hashtags": Relevant LinkedIn hashtags based on keywords in the Content Feed, AND ALWAYS include "@spatialnomadsllc" as one of the hashtag/tag elements. (e.g. ["#SpatialComputing", "#DigitalTwins", "#OpenUSD", "@spatialnomadsllc"]).
3. "visualPrompt": A clean, creative AI image prompt (Midjourney/DALL-E) generated directly from the content feed context. Keep it simple and relevant directly to the content feed context without adding watermarks or forced text overlays.

Structure each post output into the following JSON format:
{
  "posts": [
    {
      "hooks": [
        "Hook Option 1 (Bold Claim)...",
        "Hook Option 2 (Counter-Intuitive)...",
        "Hook Option 3 (Direct Question)..."
      ],
      "hashtags": ["#SpatialComputing", "#DigitalTwins", "@spatialnomadsllc"],
      "visualPrompt": "Creative AI image prompt describing the visual scene directly from the content feed context..."
    }
  ]
}

Return ONLY valid JSON adhering strictly to this schema.`;

    // Check if user is using custom API key (OpenRouter / OpenAI / Custom Gemini)
    if (customApiKey && customProvider && customProvider !== 'gemini-server') {
      if (customProvider === 'openrouter' || customProvider === 'openai') {
        const endpoint = customProvider === 'openrouter'
          ? 'https://openrouter.ai/api/v1/chat/completions'
          : 'https://api.openai.com/v1/chat/completions';
        
        const model = customProvider === 'openrouter' ? 'google/gemini-2.5-flash' : 'gpt-4o-mini';

        const openAiRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${customApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: `Here is my Content Feed:\n\n${input}` }
            ],
            response_format: { type: 'json_object' }
          })
        });

        if (!openAiRes.ok) {
          const errText = await openAiRes.text();
          throw new Error(`External Provider API error: ${openAiRes.status} - ${errText}`);
        }

        const data = await openAiRes.json();
        const contentStr = data.choices?.[0]?.message?.content || '{}';
        const parsed = parseJsonFromText(contentStr);
        return res.json(parsed);
      }
    }

    // Default: Use server-side Gemini SDK (@google/genai)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY environment variable is missing on server.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Analyze the following Content Feed and generate the hooks, hashtags, and visual prompt JSON:\n\n${input}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            posts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hooks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exactly 3 distinct hook variations specifically related to the content feed context'
                  },
                  hashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Keywords hashtags and @spatialnomadsllc'
                  },
                  visualPrompt: {
                    type: Type.STRING,
                    description: 'Creative AI image prompt generated directly from the content feed context'
                  }
                },
                required: ['hooks', 'hashtags', 'visualPrompt']
              }
            }
          },
          required: ['posts']
        }
      }
    });

    const jsonText = response.text || '{}';
    const parsedData = parseJsonFromText(jsonText);
    return res.json(parsedData);

  } catch (error: any) {
    console.error('Error generating posts:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate content.' });
  }
});

// 2. API Endpoint: Regenerate Creative Visual Prompt Only
app.post('/api/regenerate-visual-prompt', async (req, res) => {
  try {
    const { contextText, customApiKey, customProvider } = req.body;

    const promptInstruction = `You are an AI visual creative director.
Create ONE clean, vivid, simple Midjourney/DALL-E image prompt generated directly from the context of this Content Feed:

Content Feed Context:
${contextText || 'Spatial computing and digital twin innovation'}

CRITICAL DIRECTIVES:
1. Generate a visually rich, vivid image prompt directly reflecting the subject matter in the content feed.
2. Do NOT add watermarks, text branding, or logo overlays. Keep it simple and directly focused on the content feed subject.
3. Output ONLY a JSON object: { "visualPrompt": "Your generated prompt text here..." }`;

    // Custom provider support
    if (customApiKey && customProvider && customProvider !== 'gemini-server') {
      if (customProvider === 'openrouter' || customProvider === 'openai') {
        const endpoint = customProvider === 'openrouter'
          ? 'https://openrouter.ai/api/v1/chat/completions'
          : 'https://api.openai.com/v1/chat/completions';
        
        const model = customProvider === 'openrouter' ? 'google/gemini-2.5-flash' : 'gpt-4o-mini';

        const openAiRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${customApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: 'You generate creative AI image prompts in JSON format.' },
              { role: 'user', content: promptInstruction }
            ],
            response_format: { type: 'json_object' }
          })
        });

        if (openAiRes.ok) {
          const data = await openAiRes.json();
          const contentStr = data.choices?.[0]?.message?.content || '{}';
          const parsed = parseJsonFromText(contentStr);
          return res.json({ visualPrompt: parsed.visualPrompt || contentStr });
        }
      }
    }

    // Default Gemini API
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is missing on server.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptInstruction,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visualPrompt: { type: Type.STRING }
          },
          required: ['visualPrompt']
        }
      }
    });

    const jsonText = response.text || '{}';
    const parsed = parseJsonFromText(jsonText);
    return res.json({ visualPrompt: parsed.visualPrompt || '' });

  } catch (err: any) {
    console.error('Error regenerating visual prompt:', err);
    return res.status(500).json({ error: err.message || 'Failed to regenerate visual prompt.' });
  }
});

// 3. API Endpoint: Generate Visual Concept Preview Image
app.post('/api/generate-visual', async (req, res) => {
  try {
    const { visualPrompt } = req.body;
    if (!visualPrompt) {
      return res.status(400).json({ error: 'visualPrompt is required.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is required for image generation.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // Generate preview image with gemini-3.1-flash-lite-image
    const imageResponse = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [
          {
            text: `High quality, stylized 3D spatial computing artwork: ${visualPrompt}. Clean digital twin visual, cinematic lighting, sleek color palette.`
          }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: '16:9'
        }
      }
    });

    let imageUrl = '';
    const candidates = imageResponse.candidates || [];
    if (candidates[0]?.content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: 'Image generation model returned no image data.' });
    }

    return res.json({ imageUrl });

  } catch (err: any) {
    console.error('Visual preview generation failed:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate visual image.' });
  }
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Vite Middleware & Static Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hook Studio Workspace server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
