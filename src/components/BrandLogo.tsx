import { useState, useEffect } from 'react';
import {
  BrandingSettings,
  clampNumber,
  extractBranding,
  LogoBgMode,
  LogoRadiusMode,
} from '../lib/branding';

interface BrandLogoProps {
  settings: Partial<BrandingSettings> & Record<string, any>;
  variant?: 'header' | 'mobile' | 'footer' | 'sidebar';
  className?: string;
}

const RADIUS_CLASS: Record<LogoRadiusMode, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-xl',
  full: 'rounded-full',
};

const BG_CLASS: Record<LogoBgMode, string> = {
  none: '',
  white: 'bg-white shadow-xs border border-slate-200/70',
  slate: 'bg-slate-100 border border-slate-200/70',
  dark: 'bg-slate-900 border border-slate-800',
};

function renderSplitBrandName(siteName: string, primaryColor: string, accentColor: string) {
  const clean = (siteName || 'WHIZ TECHNOLOGIES').trim();
  const parts = clean.split(/\s+/);
  if (parts.length <= 1) {
    return <span style={{ color: primaryColor }}>{clean}</span>;
  }
  const first = parts[0];
  const rest = parts.slice(1).join(' ');
  return (
    <>
      <span style={{ color: accentColor }}>{first}</span>{' '}
      <span style={{ color: primaryColor }}>{rest}</span>
    </>
  );
}

export default function BrandLogo({ settings, variant = 'header', className = '' }: BrandLogoProps) {
  const b = extractBranding(settings);
  const isDarkSurface = variant === 'footer' || variant === 'sidebar';

  const activeLogoUrl =
    isDarkSurface && b.footerLogoStyle === 'custom_dark_logo' && b.logoDarkUrl
      ? b.logoDarkUrl
      : b.logoUrl;

  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [activeLogoUrl]);

  const heightPx =
    variant === 'mobile'
      ? clampNumber(b.logoMobileHeight, 20, 64, 32)
      : variant === 'footer'
      ? clampNumber(b.logoFooterHeight, 20, 88, 36)
      : variant === 'sidebar'
      ? clampNumber(b.logoMobileHeight, 20, 44, 28)
      : clampNumber(b.logoHeight, 20, 88, 36);

  const maxWidthPx = clampNumber(b.logoMaxWidth, 80, 360, 220);
  const paddingPx = clampNumber(b.logoPadding, 0, 16, 0);
  const textSizePx =
    variant === 'mobile'
      ? Math.max(14, clampNumber(b.logoTextSize, 14, 32, 20) - 2)
      : variant === 'sidebar'
      ? 17
      : clampNumber(b.logoTextSize, 14, 32, 20);

  const shouldInvert =
    isDarkSurface &&
    b.footerLogoStyle === 'auto_invert' &&
    b.logoBg !== 'white' &&
    b.logoBg !== 'slate';

  const hasValidImage = Boolean(activeLogoUrl && !imgFailed);
  const showImage = hasValidImage && (b.logoDisplayMode === 'image' || b.logoDisplayMode === 'image_and_text');
  const showText =
    b.logoDisplayMode === 'text' ||
    b.logoDisplayMode === 'image_and_text' ||
    !hasValidImage;

  const primaryTextColor = isDarkSurface ? '#ffffff' : b.logoTextColor;
  const accentTextColor = isDarkSurface ? '#60a5fa' : b.logoAccentColor;
  const radiusCls = RADIUS_CLASS[b.logoRadius] || 'rounded-none';
  const bgCls = isDarkSurface && b.logoBg === 'dark' ? '' : BG_CLASS[b.logoBg] || '';

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 max-w-full ${className}`}>
      {showImage && (
        <span
          className={`inline-flex items-center justify-center shrink-0 overflow-hidden ${radiusCls} ${bgCls}`}
          style={{ padding: paddingPx ? `${paddingPx}px` : undefined }}
        >
          <img
            src={activeLogoUrl}
            alt={b.logoAltText || b.siteName}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`block w-auto max-w-full transition-opacity ${
              b.logoFit === 'cover'
                ? 'object-cover'
                : b.logoFit === 'fill'
                ? 'object-fill'
                : 'object-contain'
            } ${shouldInvert ? 'brightness-0 invert' : ''} ${radiusCls}`}
            style={{
              height: `${heightPx}px`,
              maxWidth: `${maxWidthPx}px`,
            }}
          />
        </span>
      )}

      {showText && (
        <span className="inline-flex flex-col leading-none min-w-0">
          <span
            className={`font-extrabold tracking-tight truncate ${
              b.logoTextUppercase === 'true' ? 'uppercase' : ''
            }`}
            style={{ fontSize: `${textSizePx}px`, lineHeight: 1.05 }}
          >
            {renderSplitBrandName(b.siteName, primaryTextColor, accentTextColor)}
          </span>
          {b.logoTagline && variant !== 'sidebar' && (
            <span
              className={`text-[10px] font-medium tracking-wider uppercase mt-0.5 truncate ${
                isDarkSurface ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {b.logoTagline}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
