import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(__dirname, '.uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
};

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  es: 'Spanish (Español)',
  fr: 'French (Français)',
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseGeminiError(err: unknown): { status: number; message: string; retryable: boolean } {
  const rawMessage = err instanceof Error ? err.message : String(err || 'Upstream AI service error.');
  let code = 502;
  let cleanMessage = rawMessage;

  // SDK often throws stringified JSON inside err.message: {"error":{"code":503,"message":"...","status":"UNAVAILABLE"}}
  try {
    const jsonMatch = rawMessage.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const inner = parsed?.error ?? parsed;
      if (typeof inner?.code === 'number') {
        code = inner.code;
      }
      if (typeof inner?.message === 'string' && inner.message.trim()) {
        cleanMessage = inner.message.trim();
      }
    }
  } catch {
    // Keep raw message if not JSON
  }

  const lower = `${rawMessage} ${cleanMessage}`.toLowerCase();
  const statusObj = err as { status?: number };
  if (typeof statusObj?.status === 'number') {
    code = statusObj.status;
  }

  const isUnavailable =
    code === 503 ||
    code === 500 ||
    code === 504 ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('timeout') ||
    lower.includes('econnreset');
  const isRateLimit = code === 429 || lower.includes('resource_exhausted') || lower.includes('quota');
  const isAuthError =
    code === 401 ||
    code === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key not valid');

  if (isAuthError) {
    return {
      status: 403,
      message: 'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      retryable: false,
    };
  }
  if (isRateLimit) {
    return {
      status: 429,
      message: 'AI rate limit reached temporarily. Please wait a few seconds and try again.',
      retryable: true,
    };
  }
  if (isUnavailable) {
    return {
      status: 503,
      message: 'The AI model is experiencing high demand right now. Please try again in a moment.',
      retryable: true,
    };
  }

  return {
    status: code >= 400 && code < 600 ? code : 502,
    message: cleanMessage,
    retryable: false,
  };
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/uploads', (req, res) => {
    try {
      const { dataUrl } = req.body ?? {};
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        return res.status(400).json({ error: 'Invalid image payload. Expected a PNG, JPEG, or WebP data URL.' });
      }

      const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        return res.status(400).json({ error: 'Unsupported image format. Please upload PNG, JPEG, or WebP.' });
      }

      const mimeType = match[1];
      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, 'base64');

      if (buffer.length > 2 * 1024 * 1024) {
        return res.status(413).json({ error: 'Uploaded image exceeds the 2MB limit.' });
      }

      const ext = MIME_TO_EXT[mimeType] || 'webp';
      const id = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.join(UPLOADS_DIR, id);

      fs.writeFileSync(targetPath, buffer);
      return res.json({ url: `/api/uploads/${id}` });
    } catch (err) {
      console.error('Upload error:', err);
      return res.status(500).json({ error: 'Failed to store uploaded image on server.' });
    }
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const safeName = path.basename(req.params.filename);
    if (!/^[0-9]+_[a-f0-9]+\.(png|jpg|jpeg|webp)$/i.test(safeName)) {
      return res.status(400).json({ error: 'Invalid image identifier.' });
    }

    const filePath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Uploaded image not found.' });
    }

    const ext = path.extname(safeName).toLowerCase();
    res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.sendFile(filePath);
  });

  app.post('/api/ai/recommendations', async (req, res) => {
    if (!aiClient) {
      return res.status(503).json({
        error: 'Gemini AI recommendations are unavailable because GEMINI_API_KEY is not configured in the server environment.',
      });
    }

    const { profile, projects, customization, language } = req.body ?? {};
    if (!profile || typeof profile !== 'object') {
      return res.status(400).json({ error: 'Portfolio profile payload is required.' });
    }

    const langCode = typeof language === 'string' && language in LANGUAGE_LABELS ? language : 'en';
    const langLabel = LANGUAGE_LABELS[langCode];

    const projectInputs = Array.isArray(projects)
      ? projects.slice(0, 10).map((p: Record<string, unknown>) => ({
          id: String(p.id || ''),
          title: String(p.title || ''),
          description: String(p.description || ''),
          technologies: Array.isArray(p.technologies) ? p.technologies : [],
          hasGithub: Boolean(p.githubUrl),
          hasLiveDemo: Boolean(p.liveUrl),
          featured: Boolean(p.featured),
        }))
      : [];

    const promptContext = {
      template: customization?.templateId ?? 'developer',
      uiLanguage: langLabel,
      profile: {
        fullName: String(profile.fullName || ''),
        headline: String(profile.headline || ''),
        bio: String(profile.bio || ''),
        location: String(profile.location || ''),
        availability: String(profile.availability || ''),
        skills: Array.isArray(profile.skills) ? profile.skills : [],
        educationCount: Array.isArray(profile.education) ? profile.education.length : 0,
        experienceCount: Array.isArray(profile.experience) ? profile.experience.length : 0,
        socialLinks: profile.socialLinks || {},
      },
      projects: projectInputs,
    };

    const hasExistingCopy = Boolean(
      promptContext.profile.headline.trim() || promptContext.profile.bio.trim()
    );

    const requestConfig = {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      systemInstruction:
        'You are a senior design director and engineering hiring manager reviewing a student or early-career freelancer portfolio. ' +
        `Write "summary", "title", "impactArea", and "rationale" in ${langLabel}. ` +
        `For "suggestedValue", write in ${hasExistingCopy ? "the same language as the user's existing headline/bio (or " + langLabel + " if unclear)" : langLabel}. ` +
        'Return 4 to 5 concrete, actionable improvements grounded ONLY in the provided profile and projects (if the profile is empty, craft strong starter drafts tailored to their chosen template). ' +
        'For targetType="headline", suggestedValue must be a crisp new headline string (<= 110 chars). ' +
        'For targetType="bio", suggestedValue must be an improved 2-3 sentence bio string (<= 600 chars). ' +
        'For targetType="skills", suggestedValue must be a comma-separated list of 3-5 relevant skills to add. ' +
        'For targetType="project", set targetId to the exact project id from the input and suggestedValue to a sharper, outcome-focused project description (<= 450 chars). ' +
        'For targetType="general", provide a concrete action checklist item in suggestedValue. ' +
        'Never invent fake past jobs or fabricated metrics.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: 'A brief 1-2 sentence overall assessment of the portfolio strengths and top opportunity.',
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                targetType: {
                  type: Type.STRING,
                  enum: ['headline', 'bio', 'skills', 'project', 'general'],
                },
                targetId: { type: Type.STRING },
                title: { type: Type.STRING },
                impactArea: { type: Type.STRING },
                rationale: { type: Type.STRING },
                currentValue: { type: Type.STRING },
                suggestedValue: { type: Type.STRING },
              },
              required: ['id', 'targetType', 'title', 'impactArea', 'rationale', 'suggestedValue'],
            },
          },
        },
        required: ['summary', 'recommendations'],
      },
    };

    const contents = `Analyze this student/early-career freelancer's portfolio data and generate 4 to 5 concrete improvements:\n\n${JSON.stringify(promptContext, null, 2)}`;

    // Try primary free-tier model with exponential backoff, then fallback to flash-lite on 503/429 spikes
    const attempts: { model: string; delayMs: number }[] = [
      { model: 'gemini-4-hydrogen', delayMs: 0 },
      { model: 'gemini-4-hydrogen', delayMs: 750 },
      { model: 'gemini-3.1-flash-lite', delayMs: 500 },
    ];

    let lastErrInfo: { status: number; message: string; retryable: boolean } | null = null;

    for (const attempt of attempts) {
      if (attempt.delayMs > 0) {
        await sleep(attempt.delayMs);
      }

      try {
        const response = await aiClient.models.generateContent({
          model: attempt.model,
          contents,
          config: requestConfig,
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          lastErrInfo = {
            status: 502,
            message: 'Gemini returned an empty recommendation response.',
            retryable: true,
          };
          continue;
        }

        const cleanedJson = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();

        const parsed = JSON.parse(cleanedJson) as {
          summary?: string;
          recommendations?: Array<Record<string, unknown>>;
        };

        const validTargetIds = new Set(projectInputs.map((p) => p.id).filter(Boolean));
        const normalizedRecs = Array.isArray(parsed.recommendations)
          ? parsed.recommendations.slice(0, 6).map((rec, idx) => {
              const rawType = String(rec.targetType || 'general');
              const targetType = ['headline', 'bio', 'skills', 'project', 'general'].includes(rawType)
                ? rawType
                : 'general';
              let targetId = typeof rec.targetId === 'string' ? rec.targetId.trim() : '';
              if (targetType === 'project' && (!targetId || !validTargetIds.has(targetId))) {
                targetId = projectInputs[0]?.id || '';
              }
              return {
                id: String(rec.id || `rec_${idx + 1}`),
                targetType: targetType === 'project' && !targetId ? 'general' : targetType,
                ...(targetId ? { targetId } : {}),
                title: String(rec.title || 'Portfolio improvement').trim(),
                impactArea: String(rec.impactArea || 'Portfolio Impact').trim(),
                rationale: String(rec.rationale || '').trim(),
                ...(typeof rec.currentValue === 'string' && rec.currentValue.trim()
                  ? { currentValue: rec.currentValue.trim() }
                  : {}),
                suggestedValue: String(rec.suggestedValue || '').trim(),
              };
            })
          : [];

        if (normalizedRecs.length === 0) {
          lastErrInfo = {
            status: 502,
            message: 'AI returned no actionable recommendations. Please try again.',
            retryable: true,
          };
          continue;
        }

        return res.json({
          summary: String(parsed.summary || '').trim(),
          recommendations: normalizedRecs,
        });
      } catch (err) {
        const parsedErr = parseGeminiError(err);
        lastErrInfo = parsedErr;
        console.warn(`Gemini attempt failed (${attempt.model}):`, parsedErr.message);
        if (!parsedErr.retryable) {
          return res.status(parsedErr.status).json({ error: parsedErr.message });
        }
      }
    }

    return res.status(lastErrInfo?.status || 503).json({
      error:
        lastErrInfo?.message ||
        'Could not generate AI recommendations right now. Please try again in a moment.',
    });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(distDir));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioCraft server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
