import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import {GoogleGenAI} from '@google/genai';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_HOSTS = new Set([
  'lh3.googleusercontent.com',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

async function resolveImagePayload(body: {
  imageBase64?: unknown;
  mimeType?: unknown;
  imageUrl?: unknown;
}): Promise<{data: string; mimeType: string}> {
  if (typeof body.imageBase64 === 'string' && body.imageBase64.trim().length > 0) {
    const cleanBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, '').trim();
    const mimeType =
      typeof body.mimeType === 'string' && body.mimeType.startsWith('image/')
        ? body.mimeType
        : 'image/jpeg';
    if (cleanBase64.length > 10 * 1024 * 1024) {
      throw new Error('Image is too large. Please upload a photo under 7 MB.');
    }
    return {data: cleanBase64, mimeType};
  }

  if (typeof body.imageUrl === 'string' && body.imageUrl.trim().length > 0) {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(body.imageUrl);
    } catch {
      throw new Error('Invalid image URL.');
    }
    if (parsedUrl.protocol !== 'https:' || !ALLOWED_IMAGE_HOSTS.has(parsedUrl.hostname)) {
      throw new Error('Image URL host is not allowed.');
    }
    const imgResponse = await fetch(parsedUrl.toString());
    if (!imgResponse.ok) {
      throw new Error(`Could not fetch image (${imgResponse.status}).`);
    }
    const contentType = imgResponse.headers.get('content-type') || 'image/jpeg';
    const mimeType = contentType.split(';')[0].trim();
    if (!mimeType.startsWith('image/')) {
      throw new Error('Selected URL did not return an image.');
    }
    const buffer = Buffer.from(await imgResponse.arrayBuffer());
    return {data: buffer.toString('base64'), mimeType};
  }

  throw new Error('Please upload or capture a photo before analyzing.');
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '12mb'}));

  app.post('/api/analyze-waste', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
        });
        return;
      }

      const {imageBase64, mimeType, imageUrl, neighborhood} = req.body ?? {};
      const locationLabel =
        typeof neighborhood === 'string' && neighborhood.trim().length > 0
          ? neighborhood.trim().slice(0, 100)
          : 'Karachi';

      const image = await resolveImagePayload({imageBase64, mimeType, imageUrl});

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a waste-management analyst for HeatClean in Karachi, Pakistan. Inspect the garbage photo concisely and accurately. Classify the waste type, estimate recyclable items with approximate shares if visible, score cleanup urgency from 1 (minor litter) to 5 (severe health/blocking hazard), pick a short urgency label (Low, Moderate, Medium, High, or Critical), list 2 to 4 practical tools needed (such as Gloves, Heavy Bags, Broom, Shovel, Cart, or Truck), and write a short 6-10 word cleanup summary.',
        input: [
          {
            type: 'image',
            mime_type: image.mimeType,
            data: image.data,
          },
          {
            type: 'text',
            text: `Analyze this garbage report photo from ${locationLabel}, Karachi for a volunteer cleanup crew.`,
          },
        ],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              wasteType: {
                type: 'string',
                description: 'Concise waste type headline, e.g., Mixed Plastic & Household Bags.',
              },
              recyclables: {
                type: 'string',
                description:
                  'Recyclable materials visible with approximate shares, e.g., PET Bottles (60%), Cardboard Cartons, Tin Cans.',
              },
              urgencyScore: {
                type: 'integer',
                description: 'Urgency score from 1 (lowest) to 5 (highest).',
              },
              urgencyLabel: {
                type: 'string',
                description: 'One-word severity label: Low, Moderate, Medium, High, or Critical.',
              },
              toolsNeeded: {
                type: 'array',
                items: {type: 'string'},
                description: '2 to 4 practical cleanup tools needed, e.g., Gloves, Heavy Bags, Truck.',
              },
              summary: {
                type: 'string',
                description: 'Short description for the map pin and job card (max 10 words).',
              },
            },
            required: [
              'wasteType',
              'recyclables',
              'urgencyScore',
              'urgencyLabel',
              'toolsNeeded',
              'summary',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'No analysis was returned for this photo. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        wasteType: string;
        recyclables: string;
        urgencyScore: number;
        urgencyLabel: string;
        toolsNeeded: string[];
        summary: string;
      };

      const clampedScore = Math.max(1, Math.min(5, Math.round(Number(parsed.urgencyScore) || 3)));
      const normalizedTools = Array.isArray(parsed.toolsNeeded)
        ? parsed.toolsNeeded
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .slice(0, 5)
        : ['Gloves', 'Heavy Bags'];

      res.json({
        wasteType: String(parsed.wasteType || 'Mixed Municipal Waste'),
        recyclables: String(parsed.recyclables || 'Plastic bottles, cardboard'),
        urgencyScore: clampedScore,
        urgencyLabel: String(
          parsed.urgencyLabel ||
            (clampedScore >= 5
              ? 'Critical'
              : clampedScore === 4
                ? 'High'
                : clampedScore === 3
                  ? 'Medium'
                  : clampedScore === 2
                    ? 'Moderate'
                    : 'Low'),
        ),
        toolsNeeded: normalizedTools.length > 0 ? normalizedTools : ['Gloves', 'Heavy Bags'],
        summary: String(parsed.summary || 'Reported waste pile awaiting cleanup crew'),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to analyze waste photo.';
      console.error('Waste analysis error:', error);
      res.status(500).json({error: message});
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HeatClean server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
