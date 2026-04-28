// ============================================
// Infip.pro — OpenAI-compatible image API
// https://api.infip.pro — used for circuit / diagram images (browser-safe via dev proxy).
// ============================================

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/** Dev: use Vite proxy to avoid CORS. Prod: direct API (set reverse proxy / VITE_INFIP_BASE_URL if blocked). */
const getInfipBase = (): string => {
  const custom = (import.meta.env.VITE_INFIP_BASE_URL as string | undefined)?.replace(/\/$/, '');
  if (custom) return custom;
  if (import.meta.env.DEV) return '/api/infip';
  return 'https://api.infip.pro';
};

/** In dev, API may return absolute https://api.infip.pro/... poll URLs — route through Vite proxy. */
const rewriteInfipUrlForDev = (url: string): string => {
  if (!import.meta.env.DEV) return url;
  try {
    const u = new URL(url);
    if (u.hostname === 'api.infip.pro') {
      return `/api/infip${u.pathname}${u.search}`;
    }
  } catch {
    /* keep */
  }
  return url;
};

// flux-schnell (and some others) return 403 on free keys: "requires a 'pro' tier key".
// Prefer models Infip documents as sync + generally available on standard keys.
const SYNC_MODEL_DEFAULT = 'img3';
const FALLBACK_MODELS = ['img3', 'sdxl-lite', 'lucid-origin', 'phoenix', 'img4', 'flux-schnell'];

type InfipImageItem = { url?: string; b64_json?: string; b64?: string };

function extractMarkdownImages(data: unknown): string | null {
  const d = data as {
    data?: InfipImageItem[];
    images?: InfipImageItem[];
    output?: { data?: InfipImageItem[] };
  };
  const items = d?.data || d?.images || d?.output?.data;
  if (!Array.isArray(items) || items.length === 0) return null;

  const lines: string[] = [];
  items.forEach((item, i) => {
    if (item?.url) {
      lines.push(`![Circuit diagram ${i + 1}](${item.url})`);
    } else {
      const b64 = item?.b64_json || item?.b64;
      if (b64) {
        lines.push(`![Circuit diagram ${i + 1}](data:image/png;base64,${b64})`);
      }
    }
  });
  return lines.length > 0 ? lines.join('\n\n') : null;
}

function infipErrorDetail(data: unknown): string {
  const d = data as { detail?: string; error?: { message?: string } };
  return d?.detail || d?.error?.message || '';
}

function isAsyncTask(data: unknown): data is { task_id: string; poll_url?: string; status?: string } {
  const d = data as { task_id?: string; status?: string };
  if (typeof d?.task_id !== 'string' || !d.task_id.trim()) return false;
  const st = String(d.status ?? 'pending').toLowerCase();
  return ['pending', 'processing', 'queued', 'running'].includes(st);
}

async function pollInfipTask(pollUrl: string): Promise<string | null> {
  const key = import.meta.env.VITE_INFIP_API_KEY as string | undefined;
  if (!key) return null;

  const url = rewriteInfipUrlForDev(pollUrl);
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    await sleep(2000);
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${key}` },
    }).catch(() => null);
    if (!res?.ok) continue;

    const data = await res.json().catch(() => ({}));

    const md = extractMarkdownImages(data);
    if (md) return md;

    const st = String((data as { status?: string }).status || '').toLowerCase();
    if (st === 'failed' || st === 'error' || st === 'cancelled') {
      console.warn('Infip task failed:', data);
      return null;
    }

    const nested = (data as { result?: unknown }).result;
    if (nested) {
      const nestedMd = extractMarkdownImages(nested);
      if (nestedMd) return nestedMd;
    }
  }
  return null;
}

/**
 * Returns markdown with embedded images, or null if Infip is not configured / request failed.
 */
export async function tryInfipImageGeneration(userPrompt: string): Promise<string | null> {
  const key = import.meta.env.VITE_INFIP_API_KEY as string | undefined;
  if (!key?.trim()) {
    if (import.meta.env.DEV) {
      console.warn('VITE_INFIP_API_KEY not set — skipping Infip image generation.');
    }
    return null;
  }

  const base = getInfipBase();
  const configured =
    (import.meta.env.VITE_INFIP_IMAGE_MODEL as string | undefined)?.trim() || SYNC_MODEL_DEFAULT;
  const modelChain = [...new Set([configured, ...FALLBACK_MODELS])];

  const prompt = `Clean professional electronics schematic / circuit diagram style, labeled components and clear connections, technical illustration (not a photograph). White or very light background.\n\nUser request:\n${userPrompt}`;

  let lastLog = '';

  modelLoop: for (const m of modelChain) {
    for (const response_format of ['url', 'b64'] as const) {
      const body: Record<string, unknown> = {
        model: m,
        prompt,
        n: 1,
        size: '1024x1024',
        response_format,
      };

      const res = await fetch(`${base}/v1/images/generations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(body),
      }).catch(err => {
        lastLog = `fetch failed: ${err instanceof Error ? err.message : String(err)}`;
        return null;
      });

      if (!res) continue;

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = infipErrorDetail(data);
        lastLog = `[${m}] HTTP ${res.status}${detail ? `: ${detail}` : ''}`;
        console.warn('Infip image API:', lastLog);
        if (res.status === 401) return null;
        continue;
      }

      const syncMd = extractMarkdownImages(data);
      if (syncMd) {
        return `**Generated circuit image**\n\n${syncMd}`;
      }

      if (isAsyncTask(data)) {
        const pollUrl =
          (data as { poll_url?: string }).poll_url ||
          `${base}/v1/tasks/${encodeURIComponent((data as { task_id: string }).task_id)}`;
        const polled = await pollInfipTask(pollUrl);
        if (polled) return `**Generated circuit image**\n\n${polled}`;
        continue modelLoop;
      }
    }
  }

  console.warn(
    'Infip: no image returned after trying models',
    modelChain.join(', '),
    lastLog ? `Last error: ${lastLog}` : ''
  );
  return null;
}
