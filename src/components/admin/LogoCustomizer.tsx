import { ChangeEvent, DragEvent, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Upload,
  Trash2,
  RotateCcw,
  Image as ImageIcon,
  Monitor,
  Smartphone,
  Moon,
  Globe,
  Type,
  Sliders,
} from 'lucide-react';
import BrandLogo from '../BrandLogo';
import {
  DEFAULT_BRANDING,
  FooterLogoStyle,
  LogoBgMode,
  LogoDisplayMode,
  LogoFitMode,
  LogoRadiusMode,
  uploadLogoAsset,
} from '../../lib/branding';

interface LogoCustomizerProps {
  settings: Record<string, any>;
  onUpdate: (patch: Record<string, string>) => void;
  token: string | null;
}

type UploadTarget = 'logoUrl' | 'logoDarkUrl' | 'faviconUrl';

const UPLOAD_META: Record<
  UploadTarget,
  { label: string; hint: string; maxW: number; maxH: number }
> = {
  logoUrl: {
    label: 'Primary Logo (Header / Light Background)',
    hint: 'PNG, SVG, WebP, or JPG (transparent recommended, max 6MB)',
    maxW: 800,
    maxH: 300,
  },
  logoDarkUrl: {
    label: 'Dark Background Logo (Footer / Sidebar)',
    hint: 'Light/white version of your logo for dark backgrounds',
    maxW: 800,
    maxH: 300,
  },
  faviconUrl: {
    label: 'Website Favicon (Browser Tab Icon)',
    hint: 'Square PNG, ICO, or SVG recommended (e.g. 64×64 or 128×128)',
    maxW: 128,
    maxH: 128,
  },
};

export default function LogoCustomizer({ settings, onUpdate, token }: LogoCustomizerProps) {
  const [uploadingField, setUploadingField] = useState<UploadTarget | null>(null);
  const [dragField, setDragField] = useState<UploadTarget | null>(null);

  const displayMode = (settings.logoDisplayMode || DEFAULT_BRANDING.logoDisplayMode) as LogoDisplayMode;
  const logoFit = (settings.logoFit || DEFAULT_BRANDING.logoFit) as LogoFitMode;
  const logoRadius = (settings.logoRadius || DEFAULT_BRANDING.logoRadius) as LogoRadiusMode;
  const logoBg = (settings.logoBg || DEFAULT_BRANDING.logoBg) as LogoBgMode;
  const footerLogoStyle = (settings.footerLogoStyle ||
    DEFAULT_BRANDING.footerLogoStyle) as FooterLogoStyle;

  const processFile = async (field: UploadTarget, file: File) => {
    const meta = UPLOAD_META[field];
    try {
      setUploadingField(field);
      const url = await uploadLogoAsset(file, token, {
        maxWidth: meta.maxW,
        maxHeight: meta.maxH,
      });
      const patch: Record<string, string> = { [field]: url };
      if (field === 'logoDarkUrl') {
        patch.footerLogoStyle = 'custom_dark_logo';
      }
      onUpdate(patch);
      toast.success(
        field === 'faviconUrl'
          ? 'Favicon ready! Click Save Settings to apply.'
          : 'Logo ready! Click Save Settings to apply.'
      );
    } catch (err: any) {
      toast.error(err?.message || 'Failed to process image');
    } finally {
      setUploadingField(null);
    }
  };

  const handleFileInput = (field: UploadTarget) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      processFile(field, file);
    }
  };

  const handleDrop = (field: UploadTarget) => (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragField(null);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(field, file);
    }
  };

  const handleResetStyles = () => {
    onUpdate({
      logoDisplayMode: DEFAULT_BRANDING.logoDisplayMode,
      logoHeight: DEFAULT_BRANDING.logoHeight,
      logoMobileHeight: DEFAULT_BRANDING.logoMobileHeight,
      logoFooterHeight: DEFAULT_BRANDING.logoFooterHeight,
      logoMaxWidth: DEFAULT_BRANDING.logoMaxWidth,
      logoFit: DEFAULT_BRANDING.logoFit,
      logoRadius: DEFAULT_BRANDING.logoRadius,
      logoPadding: DEFAULT_BRANDING.logoPadding,
      logoBg: DEFAULT_BRANDING.logoBg,
      footerLogoStyle: DEFAULT_BRANDING.footerLogoStyle,
      logoTextColor: DEFAULT_BRANDING.logoTextColor,
      logoAccentColor: DEFAULT_BRANDING.logoAccentColor,
      logoTextSize: DEFAULT_BRANDING.logoTextSize,
      logoTextUppercase: DEFAULT_BRANDING.logoTextUppercase,
    });
    toast.success('Logo styling reset to defaults');
  };

  const renderUploadBox = (field: UploadTarget, darkPreview = false) => {
    const meta = UPLOAD_META[field];
    const value = String(settings[field] || '');
    const isBusy = uploadingField === field;
    const isDragging = dragField === field;

    return (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (dragField !== field) setDragField(field);
        }}
        onDragLeave={() => setDragField(null)}
        onDrop={handleDrop(field)}
        className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">{meta.label}</p>
            <p className="text-xs text-slate-500">{meta.hint}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors">
              {isBusy ? (
                <span className="w-3.5 h-3.5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {isBusy ? 'Optimizing...' : value ? 'Replace File' : 'Upload File'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileInput(field)}
                disabled={isBusy}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onUpdate({ [field]: '' })}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div
            className={`h-16 w-full sm:w-32 shrink-0 rounded-lg border flex items-center justify-center p-2 overflow-hidden ${
              darkPreview
                ? 'bg-slate-950 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            {value ? (
              <img
                src={value}
                alt={meta.label}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <ImageIcon
                className={`w-6 h-6 ${darkPreview ? 'text-slate-600' : 'text-slate-300'}`}
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={value}
              onChange={(e) => onUpdate({ [field]: e.target.value })}
              placeholder={
                field === 'faviconUrl'
                  ? 'https://example.com/favicon.png or drag & drop'
                  : 'https://example.com/logo.png or drag & drop'
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {value && (
              <p className="mt-1 text-[11px] text-slate-500 truncate">
                {value.startsWith('data:')
                  ? 'Stored directly in database (optimized & Turso-safe)'
                  : `External URL: ${value}`}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Interactive Preview */}
      <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Live Logo Preview
          </span>
          <button
            type="button"
            onClick={handleResetStyles}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Styles
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Header Light Preview */}
          <div className="p-4 bg-white">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
              <Monitor className="w-3.5 h-3.5" />
              Desktop Header
            </div>
            <div className="min-h-[68px] px-4 rounded-lg border border-slate-200/80 bg-white flex items-center justify-between gap-4 overflow-hidden">
              <BrandLogo settings={settings} variant="header" />
              <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-slate-400 shrink-0">
                <span>Home</span>
                <span>Services</span>
                <span>Shop</span>
              </div>
            </div>
          </div>

          {/* Dark Footer Preview */}
          <div className="p-4 bg-slate-900">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
              <Moon className="w-3.5 h-3.5" />
              Dark Footer
            </div>
            <div className="min-h-[68px] px-4 rounded-lg border border-slate-800 bg-slate-950 flex items-center overflow-hidden">
              <BrandLogo settings={settings} variant="footer" />
            </div>
          </div>
        </div>

        {/* Mobile + Browser Tab Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-slate-200 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-4 bg-slate-50/50">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
              <Smartphone className="w-3.5 h-3.5" />
              Mobile Header / Drawer
            </div>
            <div className="min-h-[56px] max-w-[280px] px-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between overflow-hidden">
              <BrandLogo settings={settings} variant="mobile" />
              <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 shrink-0" />
            </div>
          </div>

          <div className="p-4 bg-slate-50/50">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
              <Globe className="w-3.5 h-3.5" />
              Browser Tab (Favicon)
            </div>
            <div className="inline-flex items-center gap-2.5 px-3 py-2 rounded-t-lg border border-slate-200 bg-white max-w-full shadow-xs">
              {settings.faviconUrl ? (
                <img
                  src={settings.faviconUrl}
                  alt="Favicon"
                  className="w-4 h-4 rounded-xs object-contain shrink-0"
                />
              ) : (
                <Globe className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span className="text-xs font-medium text-slate-700 truncate max-w-[200px]">
                {settings.siteName || 'Website'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Uploaders */}
      <div className="space-y-4">
        {renderUploadBox('logoUrl', false)}

        <div className="grid grid-cols-1 gap-4">
          {footerLogoStyle === 'custom_dark_logo' && renderUploadBox('logoDarkUrl', true)}
          {renderUploadBox('faviconUrl', false)}
        </div>
      </div>

      {/* Display Mode & Footer Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Logo Display Mode
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'image', label: 'Image Only' },
                { value: 'image_and_text', label: 'Logo + Text' },
                { value: 'text', label: 'Text Only' },
              ] as { value: LogoDisplayMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdate({ logoDisplayMode: opt.value })}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  displayMode === opt.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Footer / Dark Mode Logo
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'auto_invert', label: 'Auto White' },
                { value: 'original', label: 'Original Color' },
                { value: 'custom_dark_logo', label: 'Custom Dark' },
              ] as { value: FooterLogoStyle; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdate({ footerLogoStyle: opt.value })}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  footerLogoStyle === opt.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sizing & Framing Controls */}
      <div className="rounded-xl border border-slate-200 p-4 sm:p-5 bg-slate-50/50 space-y-5">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-600" />
          Logo Size &amp; Frame Customization
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              key: 'logoHeight',
              label: 'Header Height',
              min: 20,
              max: 88,
              fallback: '36',
            },
            {
              key: 'logoMobileHeight',
              label: 'Mobile Height',
              min: 20,
              max: 64,
              fallback: '32',
            },
            {
              key: 'logoFooterHeight',
              label: 'Footer Height',
              min: 20,
              max: 88,
              fallback: '36',
            },
            {
              key: 'logoMaxWidth',
              label: 'Max Width',
              min: 80,
              max: 360,
              fallback: '220',
            },
          ].map((ctrl) => {
            const val = String(settings[ctrl.key] || ctrl.fallback);
            return (
              <div key={ctrl.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>{ctrl.label}</span>
                  <span className="font-bold text-indigo-600 tabular-nums">{val}px</span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={val}
                  onChange={(e) => onUpdate({ [ctrl.key]: e.target.value })}
                  className="w-full accent-indigo-600"
                />
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image Fit</label>
            <select
              value={logoFit}
              onChange={(e) => onUpdate({ logoFit: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="contain">Contain (Keep Ratio)</option>
              <option value="cover">Cover (Crop to Fill)</option>
              <option value="fill">Stretch</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Corner Shape</label>
            <select
              value={logoRadius}
              onChange={(e) => onUpdate({ logoRadius: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="none">Square (None)</option>
              <option value="sm">Soft (4px)</option>
              <option value="md">Rounded (8px)</option>
              <option value="lg">Large (12px)</option>
              <option value="full">Circle / Pill</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Logo Background
            </label>
            <select
              value={logoBg}
              onChange={(e) => onUpdate({ logoBg: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="none">Transparent (None)</option>
              <option value="white">White Card</option>
              <option value="slate">Light Slate</option>
              <option value="dark">Dark Badge</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Frame Padding</span>
              <span className="font-bold text-indigo-600 tabular-nums">
                {settings.logoPadding || '0'}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={16}
              value={settings.logoPadding || '0'}
              onChange={(e) => onUpdate({ logoPadding: e.target.value })}
              className="w-full accent-indigo-600 mt-2"
            />
          </div>
        </div>
      </div>

      {/* Text Wordmark / Tagline & SEO Alt Text */}
      <div className="rounded-xl border border-slate-200 p-4 sm:p-5 bg-slate-50/50 space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Type className="w-4 h-4 text-indigo-600" />
          Brand Text, Tagline &amp; Alt Text
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Logo Tagline (Optional)
            </label>
            <input
              type="text"
              value={settings.logoTagline || ''}
              onChange={(e) => onUpdate({ logoTagline: e.target.value })}
              placeholder="e.g. Smart IT Solutions"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Logo Alt Text (SEO)
            </label>
            <input
              type="text"
              value={settings.logoAltText || ''}
              onChange={(e) => onUpdate({ logoAltText: e.target.value })}
              placeholder="Defaults to Site Name"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Text Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={settings.logoTextColor || DEFAULT_BRANDING.logoTextColor}
                onChange={(e) => onUpdate({ logoTextColor: e.target.value })}
                className="w-9 h-9 rounded border border-slate-300 cursor-pointer bg-white p-0.5"
              />
              <input
                type="text"
                value={settings.logoTextColor || DEFAULT_BRANDING.logoTextColor}
                onChange={(e) => onUpdate({ logoTextColor: e.target.value })}
                className="flex-1 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Accent Word Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={settings.logoAccentColor || DEFAULT_BRANDING.logoAccentColor}
                onChange={(e) => onUpdate({ logoAccentColor: e.target.value })}
                className="w-9 h-9 rounded border border-slate-300 cursor-pointer bg-white p-0.5"
              />
              <input
                type="text"
                value={settings.logoAccentColor || DEFAULT_BRANDING.logoAccentColor}
                onChange={(e) => onUpdate({ logoAccentColor: e.target.value })}
                className="flex-1 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Text Size</span>
              <span className="font-bold text-indigo-600 tabular-nums">
                {settings.logoTextSize || '20'}px
              </span>
            </div>
            <input
              type="range"
              min={14}
              max={32}
              value={settings.logoTextSize || '20'}
              onChange={(e) => onUpdate({ logoTextSize: e.target.value })}
              className="w-full accent-indigo-600 mt-2"
            />
          </div>

          <label className="flex items-center gap-2 h-9 px-3 rounded-lg bg-white border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={(settings.logoTextUppercase || 'true') === 'true'}
              onChange={(e) =>
                onUpdate({ logoTextUppercase: e.target.checked ? 'true' : 'false' })
              }
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
            <span className="text-xs font-semibold text-slate-700">Uppercase Text</span>
          </label>
        </div>
      </div>
    </div>
  );
}
