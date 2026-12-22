import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer as createViteServer} from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const MAX_BIO_LENGTH = 160;
export const MAX_NAME_LENGTH = 60;

interface ProfileErrors {
  name?: string;
  bio?: string;
  image_url?: string;
}

function validateProfileInput(body: unknown): {
  valid: boolean;
  errors: ProfileErrors;
  data?: {name: string; bio: string; image_url: string};
} {
  const errors: ProfileErrors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: {
        name: 'Name is required.',
        bio: 'Bio is required.',
        image_url: 'Image URL is required.',
      },
    };
  }

  const record = body as Record<string, unknown>;
  const rawName = typeof record.name === 'string' ? record.name.trim() : '';
  const rawBio = typeof record.bio === 'string' ? record.bio.trim() : '';
  const rawImageUrl =
    typeof record.image_url === 'string' ? record.image_url.trim() : '';

  if (!rawName) {
    errors.name = 'Please enter your name.';
  } else if (rawName.length > MAX_NAME_LENGTH) {
    errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!rawBio) {
    errors.bio = 'Please write a short bio.';
  } else if (rawBio.length > MAX_BIO_LENGTH) {
    errors.bio = `Bio must be ${MAX_BIO_LENGTH} characters or fewer (currently ${rawBio.length}).`;
  }

  if (!rawImageUrl) {
    errors.image_url = 'Please enter a profile image URL.';
  } else if (!rawImageUrl.startsWith('https://')) {
    errors.image_url = 'Image URL must start with https://';
  } else {
    try {
      const parsed = new URL(rawImageUrl);
      if (parsed.protocol !== 'https:' || !parsed.hostname) {
        errors.image_url = 'Please enter a valid https:// image URL.';
      }
    } catch {
      errors.image_url = 'Please enter a valid https:// image URL.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return {valid: false, errors};
  }

  return {
    valid: true,
    errors: {},
    data: {
      name: rawName,
      bio: rawBio,
      image_url: rawImageUrl,
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '32kb'}));

  // Handle malformed JSON request bodies cleanly with HTTP 400
  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({
        ok: false,
        error: 'Request body must be valid JSON.',
        errors: {},
      });
      return;
    }
    next(err);
  });

  // Expose validation config for clients if requested
  app.get('/api/config', (_req: Request, res: Response) => {
    res.json({
      max_bio_length: MAX_BIO_LENGTH,
      max_name_length: MAX_NAME_LENGTH,
    });
  });

  // Core assignment endpoint: POST /profile
  app.post('/profile', (req: Request, res: Response) => {
    const result = validateProfileInput(req.body);
    if (!result.valid || !result.data) {
      const firstMessage =
        result.errors.name ||
        result.errors.bio ||
        result.errors.image_url ||
        'Please fix the highlighted fields.';
      res.status(400).json({
        ok: false,
        error: firstMessage,
        errors: result.errors,
      });
      return;
    }

    const {name, bio, image_url} = result.data;
    res.status(200).json({
      ok: true,
      name,
      bio,
      image_url,
      profile: {
        name,
        bio,
        image_url,
      },
      created_at: new Date().toISOString(),
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Profile Card Generator listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
