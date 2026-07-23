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
    const { input, tone = 'visionary', visualStyle = 'spatial-3d', mode = 'auto-batch', customApiKey, customProvider } = req.body;

    if (!input || typeof input !== 'string' || !input.trim()) {
      return res.status(400).json({ error: 'Input text is required.' });
    }

    // Determine system prompt based on options
    const systemInstruction = `You are an expert LinkedIn Content Strategist specializing in spatial computing, 3D mapping, computer vision, OpenUSD, digital twins, and geospatial technology for Spatial Nomads and enterprise tech leaders.

Your task is to analyze the user's provided news items or technical article and output structured, high-engagement LinkedIn posts.

Mode instruction: ${mode === 'single-article' ? 'Treat the entire input as ONE single in-depth article and generate 1 comprehensive post with 3 distinct hook variations.' : 'Analyze the input and identify all distinct news items or updates. Generate 1 post for EACH distinct news item (or 1 post if only 1 topic is present).'}

Tone requirement: ${tone} (Adjust vocabulary and pacing accordingly).
Visual Style requirement for image prompt: ${visualStyle} style. CRITICAL VISUAL PROMPT DIRECTIVE: The visual prompt MUST depict realistic 35mm high-resolution photography of real physical workers, real industrial facilities, real equipment, real laboratories, or real infrastructure, with crisp augmented reality (AR) digital HUD overlays, glowing telemetry UI callouts, thermal heatmaps, or spatial vector grids projected directly ON TOP of the physical real-world environment. Avoid pure 3D digital renders, vector graphics, or sci-fi cartoon artwork.

For EACH post generated, you MUST provide exactly 3 distinct hooks. Make each hook concise, short, punchy, and scroll-stopping (1 short sentence max):
- Hook 1 (Bold Claim): A short, punchy, authoritative statement or bold prediction that stops the scroll.
- Hook 2 (Counter-Intuitive / Data-Driven): A concise surprising stat or unexpected angle.
- Hook 3 (Direct Question): A brief, compelling question directed at spatial computing leaders.

Structure each post output into the following JSON structure:
{
  "posts": [
    {
      "title": "Clean, descriptive headline or title for the news item extracted directly from the original source feed paste",
      "hooks": [
        "Hook Option 1 (Bold Claim)...",
        "Hook Option 2 (Counter-Intuitive)...",
        "Hook Option 3 (Direct Question)..."
      ],
      "summary": "2-3 crisp bullet points or short paragraph summarizing the key technical update or news.",
      "soWhat": "1-2 sharp sentences explaining why this matters specifically to spatial developers, founders, or enterprise innovators.",
      "sourceLink": "Extracted URL if present in input, or leave blank/placeholder if not provided",
      "hashtags": ["#SpatialComputing", "#DigitalTwins", "#OpenUSD", "#ComputerVision"],
      "visualPrompt": "Detailed AI image generation prompt (Midjourney/DALL-E) matching the requested ${visualStyle} visual style. MUST include a glowing cyber watermark at bottom right reading 'SPATIAL FEATURE BY SPATIALNOMADS.COM' --ar 16:9"
    }
  ]
}

Return ONLY valid JSON adhering strictly to this schema. Do not include markdown preamble outside the JSON if using json response format.`;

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
              { role: 'user', content: `Here is the input newsfeed / article:\n\n${input}` }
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
      contents: `Analyze the following news text and generate the LinkedIn posts JSON:\n\n${input}`,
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
                  title: {
                    type: Type.STRING,
                    description: 'Clean headline or title for the news item extracted directly from the source feed'
                  },
                  hooks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exactly 3 distinct hook variations: [Bold Claim, Counter-Intuitive, Direct Question]'
                  },
                  summary: {
                    type: Type.STRING,
                    description: '2-3 bullet points or short paragraph summarizing the news'
                  },
                  soWhat: {
                    type: Type.STRING,
                    description: 'Why it matters for spatial computing & digital twin leaders'
                  },
                  sourceLink: {
                    type: Type.STRING,
                    description: 'Original URL or link if available'
                  },
                  hashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '3-5 relevant LinkedIn hashtags'
                  },
                  visualPrompt: {
                    type: Type.STRING,
                    description: 'Midjourney/DALL-E visual generation prompt with --ar 16:9'
                  }
                },
                required: ['title', 'hooks', 'summary', 'soWhat', 'hashtags', 'visualPrompt']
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
    const { title, summary, soWhat, visualStyle = 'industrial-ar-field', customApiKey, customProvider } = req.body;

    const styleInstructions: Record<string, string> = {
      'industrial-ar-field': 'High-resolution 35mm editorial photograph of a real industrial field engineer inspecting an oil refinery or power plant, holding a ruggedized tablet with vibrant AR thermal HUD overlays, pressure callouts, and real-time telemetry graphics projected onto real valves and pipes.',
      'digital-twin-command': 'Editorial photograph of an operations director in a real modern industrial control room, viewing a realistic physical plant through a glass table with floating augmented reality 3D digital twin HUD metrics and live bottleneck indicators.',
      'edge-ai-diagram': 'Crisp photograph of a real industrial robotic arm on a factory floor, with glowing augmented technical schematics, step-by-step AR workflow cards (1, 2, 3), and NPU latency HUD badges overlaid on the physical camera hardware.',
      'temporal-evolution-split': 'Split-screen photograph of a real technician on a factory floor: left side legacy manual tools, right side same real facility with augmented 3D spatial sensing mesh and digital twin HUD overlays.',
      'spatial-3dgs-lab': 'High-detail photograph of an optics R&D laboratory technician, with a high-fidelity augmented reality Gaussian Splatting point-cloud overlay floating over real optical hardware.',
      'spatial-3d': 'Cinematic photograph of a real automated warehouse, with glowing cyan augmented reality wireframe grids and floating spatial coordinate HUD tags overlaid onto physical machinery.',
      'isometric-vector': 'High-angle editorial photograph of an industrial facility, with crisp vector digital twin blueprint lines and spatial data nodes overlaid directly onto the real building structure.',
      'photorealistic-lab': 'Macro 8k photograph of a real engineer wearing sleek optical smart glasses in a high-tech cleanroom, with lens reflections and floating augmented reality UI widgets in field of view.',
      'lidar-pointcloud': 'Aerial photograph of a real mountain construction site, with glowing spectral rainbow LiDAR elevation point-cloud scan mesh overlaid onto the physical landscape.'
    };

    const targetStyleDesc = styleInstructions[visualStyle] || styleInstructions['industrial-ar-field'];

    const promptInstruction = `You are a world-class AI visual creative director for Spatial Nomads and enterprise tech publications.
Create ONE highly detailed, vivid, professional Midjourney / DALL-E image generation prompt for a post titled "${title || 'Spatial Computing Update'}".

Post Summary: ${summary || ''}
Why it matters: ${soWhat || ''}

Aesthetic Style Required: ${targetStyleDesc}

CRITICAL CREATIVE DIRECTIVE:
The image MUST be grounded in realistic real-world photography (real people, real industrial equipment, real cleanrooms, or real architecture) with high-tech augmented digital HUD overlays, glowing telemetry, thermal wireframes, or spatial AR data elements layered on top. DO NOT describe purely synthetic 3D digital renders or vector art.

CRITICAL RULES FOR THE GENERATED PROMPT:
1. Describe real-world subject photography, lighting, camera lens (e.g. 35mm, macro, editorial photo), colors, and glowing augmented AR HUD overlay elements in rich creative detail.
2. ALWAYS end the visual prompt with: "Include a glowing cyber watermark in the bottom right corner reading 'SPATIAL FEATURE BY SPATIALNOMADS.COM' --ar 16:9"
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
