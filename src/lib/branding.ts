export type LogoDisplayMode = 'image' | 'image_and_text' | 'text';
export type LogoFitMode = 'contain' | 'cover' | 'fill';
export type LogoRadiusMode = 'none' | 'sm' | 'md' | 'lg' | 'full';
export type LogoBgMode = 'none' | 'white' | 'slate' | 'dark';
export type FooterLogoStyle = 'auto_invert' | 'original' | 'custom_dark_logo';

export interface BrandingSettings {
  siteName: string;
  logoUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  logoAltText: string;
  logoTagline: string;
  logoDisplayMode: LogoDisplayMode;
  logoHeight: string;
  logoMobileHeight: string;
  logoFooterHeight: string;
  logoMaxWidth: string;
  logoFit: LogoFitMode;
  logoRadius: LogoRadiusMode;
  logoPadding: string;
  logoBg: LogoBgMode;
  footerLogoStyle: FooterLogoStyle;
  logoTextColor: string;
  logoAccentColor: string;
  logoTextSize: string;
  logoTextUppercase: string;
}

export const DEFAULT_BRANDING: BrandingSettings = {
  siteName: 'WHIZ TECHNOLOGIES',
  logoUrl: '',
  logoDarkUrl: '',
  faviconUrl: '',
  logoAltText: '',
  logoTagline: '',
  logoDisplayMode: 'image',
  logoHeight: '36',
  logoMobileHeight: '32',
  logoFooterHeight: '36',
  logoMaxWidth: '220',
  logoFit: 'contain',
  logoRadius: 'none',
  logoPadding: '0',
  logoBg: 'none',
  footerLogoStyle: 'auto_invert',
  logoTextColor: '#0f172a',
  logoAccentColor: '#2563eb',
  logoTextSize: '20',
  logoTextUppercase: 'true',
};

const SETTINGS_UPDATED_EVENT = 'whiz:settings-updated';

export function sanitizeImageUrl(raw: unknown): string {
  if (!raw) return '';
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  if (/^javascript:/i.test(trimmed) || /^vbscript:/i.test(trimmed)) {
    return '';
  }
  return trimmed;
}

export function clampNumber(raw: unknown, min: number, max: number, fallback: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function extractBranding(data?: Record<string, any> | null): BrandingSettings {
  const src = data || {};
  const validDisplay: LogoDisplayMode[] = ['image', 'image_and_text', 'text'];
  const validFit: LogoFitMode[] = ['contain', 'cover', 'fill'];
  const validRadius: LogoRadiusMode[] = ['none', 'sm', 'md', 'lg', 'full'];
  const validBg: LogoBgMode[] = ['none', 'white', 'slate', 'dark'];
  const validFooter: FooterLogoStyle[] = ['auto_invert', 'original', 'custom_dark_logo'];

  const displayMode = validDisplay.includes(src.logoDisplayMode)
    ? src.logoDisplayMode
    : DEFAULT_BRANDING.logoDisplayMode;
  const fitMode = validFit.includes(src.logoFit) ? src.logoFit : DEFAULT_BRANDING.logoFit;
  const radiusMode = validRadius.includes(src.logoRadius)
    ? src.logoRadius
    : DEFAULT_BRANDING.logoRadius;
  const bgMode = validBg.includes(src.logoBg) ? src.logoBg : DEFAULT_BRANDING.logoBg;
  const footerStyle = validFooter.includes(src.footerLogoStyle)
    ? src.footerLogoStyle
    : DEFAULT_BRANDING.footerLogoStyle;

  return {
    siteName: String(src.siteName || DEFAULT_BRANDING.siteName),
    logoUrl: sanitizeImageUrl(src.logoUrl),
    logoDarkUrl: sanitizeImageUrl(src.logoDarkUrl),
    faviconUrl: sanitizeImageUrl(src.faviconUrl),
    logoAltText: String(src.logoAltText || ''),
    logoTagline: String(src.logoTagline || ''),
    logoDisplayMode: displayMode,
    logoHeight: String(clampNumber(src.logoHeight, 20, 88, 36)),
    logoMobileHeight: String(clampNumber(src.logoMobileHeight, 20, 64, 32)),
    logoFooterHeight: String(clampNumber(src.logoFooterHeight, 20, 88, 36)),
    logoMaxWidth: String(clampNumber(src.logoMaxWidth, 80, 360, 220)),
    logoFit: fitMode,
    logoRadius: radiusMode,
    logoPadding: String(clampNumber(src.logoPadding, 0, 16, 0)),
    logoBg: bgMode,
    footerLogoStyle: footerStyle,
    logoTextColor: /^#[0-9a-fA-F]{3,8}$/.test(String(src.logoTextColor || ''))
      ? String(src.logoTextColor)
      : DEFAULT_BRANDING.logoTextColor,
    logoAccentColor: /^#[0-9a-fA-F]{3,8}$/.test(String(src.logoAccentColor || ''))
      ? String(src.logoAccentColor)
      : DEFAULT_BRANDING.logoAccentColor,
    logoTextSize: String(clampNumber(src.logoTextSize, 14, 32, 20)),
    logoTextUppercase: src.logoTextUppercase === 'false' ? 'false' : 'true',
  };
}

export function emitSettingsUpdated(settings: Record<string, any>) {
  try {
    window.dispatchEvent(new CustomEvent(SETTINGS_UPDATED_EVENT, { detail: settings }));
  } catch {
    // Ignore in non-browser environments
  }
}

export function onSettingsUpdated(handler: (settings: Record<string, any>) => void): () => void {
  const listener = (e: Event) => {
    const custom = e as CustomEvent<Record<string, any>>;
    if (custom.detail && typeof custom.detail === 'object') {
      handler(custom.detail);
    }
  };
  window.addEventListener(SETTINGS_UPDATED_EVENT, listener);
  return () => window.removeEventListener(SETTINGS_UPDATED_EVENT, listener);
}

export function applyFavicon(faviconUrl?: string) {
  if (typeof document === 'undefined') return;
  const safeUrl = sanitizeImageUrl(faviconUrl);
  if (!safeUrl) return;

  let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  if (link.href !== safeUrl) {
    link.href = safeUrl;
  }

  let apple = document.querySelector<HTMLLinkElement>("link[rel='apple-touch-icon']");
  if (!apple) {
    apple = document.createElement('link');
    apple.rel = 'apple-touch-icon';
    document.head.appendChild(apple);
  }
  if (apple.href !== safeUrl) {
    apple.href = safeUrl;
  }
}

export function optimizeLogoFile(
  file: File,
  maxWidth = 800,
  maxHeight = 300
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml' || file.type === 'image/x-icon' || file.type === 'image/vnd.microsoft.icon') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = String(e.target?.result || '');
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (!width || !height) {
          resolve(dataUrl);
          return;
        }

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Preserve transparency as PNG; otherwise WebP keeps size tiny
        const outputType = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
        resolve(canvas.toDataURL(outputType, 0.92));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadLogoAsset(
  file: File,
  token: string | null,
  options?: { maxWidth?: number; maxHeight?: number }
): Promise<string> {
  const maxW = options?.maxWidth ?? 800;
  const maxH = options?.maxHeight ?? 300;

  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, SVG, or ICO).');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Image file is too large. Please keep it under 6MB.');
  }

  // Always produce an optimized Data URL first so Vercel serverless + Turso never loses the file
  const optimizedDataUrl = await optimizeLogoFile(file, maxW, maxH);

  // Best-effort server media upload ONLY for very large SVGs/images if desired;
  // keeping optimized Data URL ensures instant persistence across all serverless cold starts!
  if (optimizedDataUrl.length < 350_000) {
    return optimizedDataUrl;
  }

  if (token) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.url) return String(data.url);
      }
    } catch {
      // Fallback to optimized Data URL
    }
  }

  return optimizedDataUrl;
}
