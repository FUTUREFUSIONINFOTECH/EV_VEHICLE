// Shared app & company branding constants.
// Using import.meta.env.BASE_URL ensures public assets resolve properly on both
// AI Studio ('/') and GitHub Pages ('/EV_VEHICLE/').

const BASE = import.meta.env.BASE_URL || '/';

function assetUrl(path: string): string {
  const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${cleanBase}${cleanPath}`;
}

export const APP_NAME = 'E-VEHICLES';
export const APP_TAGLINE = 'Towards The Future';
export const APP_LOGO_URL = assetUrl('assets/aistudio/WhatsApp_Image_2026-12-31_at_4.40.59_PM__1__559aa06b.jpeg');

export const COMPANY_NAME = 'Future Fusion Info Tech';
export const COMPANY_TAGLINE = 'connecting ideas...';
export const COMPANY_LOGO_URL = assetUrl('assets/aistudio/WhatsApp_Image_2026-12-02_at_10.43.21_AM_07f98a4f.jpeg');
export const COMPANY_EMAIL = 'futurefusioninfotech@gmail.com';
export const COMPANY_EMAIL_HREF = `mailto:${COMPANY_EMAIL}`;
export const COMPANY_PHONE_DISPLAY = '+91 95005 53499';
export const COMPANY_PHONE_HREF = 'tel:+919500553499';
export const COMPANY_WEBSITE_DISPLAY = 'futurefusioninfotech.com';
export const COMPANY_WEBSITE_URL = 'https://futurefusioninfotech.com';
