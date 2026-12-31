import { Globe, Mail, Phone } from 'lucide-react';
import {
  APP_LOGO_URL,
  APP_NAME,
  COMPANY_EMAIL,
  COMPANY_EMAIL_HREF,
  COMPANY_LOGO_URL,
  COMPANY_NAME,
  COMPANY_PHONE_DISPLAY,
  COMPANY_PHONE_HREF,
  COMPANY_WEBSITE_DISPLAY,
  COMPANY_WEBSITE_URL,
} from '../../data/branding';

interface AppBrandBadgeProps {
  compact?: boolean;
  size?: 'compact' | 'md' | 'lg';
  subtitle?: string;
  invertText?: boolean;
}

export function AppBrandBadge({ compact = false, size, subtitle, invertText = false }: AppBrandBadgeProps) {
  const resolvedSize = size ?? (compact ? 'compact' : 'md');
  const logoBoxClass =
    resolvedSize === 'lg'
      ? 'w-16 h-16 p-1 rounded-2xl'
      : resolvedSize === 'compact'
        ? 'w-11 h-11 p-0.5 rounded-xl'
        : 'w-12 h-12 p-0.5 rounded-xl';
  const titleClass =
    resolvedSize === 'lg'
      ? 'text-xl'
      : resolvedSize === 'compact'
        ? 'text-[15px]'
        : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 min-w-0 shrink-0">
      <span
        className={`bg-white border border-black/10 shadow-sm overflow-hidden flex items-center justify-center shrink-0 ${logoBoxClass}`}
      >
        <img
          src={APP_LOGO_URL}
          alt={APP_NAME}
          className="w-full h-full object-contain scale-105"
        />
      </span>
      <span className="min-w-0 flex flex-col leading-tight text-left">
        <span
          className={`font-display font-bold tracking-tight truncate ${titleClass} ${
            invertText ? 'text-white' : 'text-[var(--ch-text)]'
          }`}
        >
          {APP_NAME}
        </span>
        {subtitle && (
          <span
            className={`${resolvedSize === 'lg' ? 'text-xs' : 'text-[10.5px]'} truncate ${
              invertText ? 'text-white/85' : 'text-[var(--ch-text-muted)]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}

interface CompanyFooterProps {
  compact?: boolean;
  className?: string;
}

export function CompanyFooter({ compact = false, className = '' }: CompanyFooterProps) {
  return (
    <footer
      className={`border-t border-[var(--ch-border)] bg-[var(--ch-surface)] text-[var(--ch-text-muted)] ${
        compact ? 'px-3.5 py-3' : 'px-5 md:px-8 py-4'
      } ${className}`}
    >
      <div
        className={`max-w-6xl mx-auto flex flex-col ${
          compact ? 'items-center text-center gap-2' : 'sm:flex-row items-center justify-between gap-3'
        }`}
      >
        <div className={`flex items-center gap-2.5 ${compact ? 'flex-col gap-1.5' : ''}`}>
          <a
            href={COMPANY_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-white border border-black/10 px-2 py-1 shadow-xs hover:opacity-90 transition-opacity shrink-0"
            title={COMPANY_NAME}
          >
            <img
              src={COMPANY_LOGO_URL}
              alt={COMPANY_NAME}
              className={`${compact ? 'h-5' : 'h-6'} w-auto object-contain`}
            />
          </a>
          <div className={`text-[11px] leading-snug ${compact ? 'text-center' : 'text-left'}`}>
            <p className="font-semibold text-[var(--ch-text)]">
              Powered by {COMPANY_NAME}
            </p>
            {!compact && (
              <p className="text-[10px] text-[var(--ch-text-muted)]">
                © {new Date().getFullYear()} {APP_NAME} · All rights reserved
              </p>
            )}
          </div>
        </div>

        <div
          className={`flex flex-wrap items-center ${
            compact ? 'justify-center gap-x-3 gap-y-1 text-[10px]' : 'justify-center sm:justify-end gap-x-4 gap-y-1.5 text-[11px]'
          }`}
        >
          <a
            href={COMPANY_PHONE_HREF}
            className="inline-flex items-center gap-1 font-mono-num font-medium text-[var(--ch-text)] hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap"
          >
            <Phone className="w-3 h-3 text-[var(--ch-accent)] shrink-0" />
            <span>{COMPANY_PHONE_DISPLAY}</span>
          </a>
          <a
            href={COMPANY_EMAIL_HREF}
            className="inline-flex items-center gap-1 font-medium text-[var(--ch-text)] hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap"
          >
            <Mail className="w-3 h-3 text-[var(--ch-accent)] shrink-0" />
            <span>{COMPANY_EMAIL}</span>
          </a>
          <a
            href={COMPANY_WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--ch-text)] hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap"
          >
            <Globe className="w-3 h-3 text-[var(--ch-accent)] shrink-0" />
            <span>{COMPANY_WEBSITE_DISPLAY}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
