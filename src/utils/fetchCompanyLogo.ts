const CACHE_DURATION = 14 * 24 * 60 * 60 * 1000; // 14 days

interface LogoCache {
  url: string;
  fetchedAt: number;
}

function getCacheKey(companyName: string): string {
  return `logo_${companyName.toLowerCase().replace(/\s+/g, '_')}`;
}

function getCachedLogo(companyName: string): string | null {
  try {
    const raw = localStorage.getItem(getCacheKey(companyName));
    if (!raw) return null;
    const cached: LogoCache = JSON.parse(raw);
    if (Date.now() - cached.fetchedAt < CACHE_DURATION) {
      return cached.url;
    }
    return null; // expired
  } catch {
    return null;
  }
}

function setCachedLogo(companyName: string, url: string): void {
  try {
    const data: LogoCache = { url, fetchedAt: Date.now() };
    localStorage.setItem(getCacheKey(companyName), JSON.stringify(data));
  } catch {
    // localStorage full or unavailable
  }
}

function extractDomain(websiteUrl: string): string | null {
  try {
    const url = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`);
    return url.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export async function fetchCompanyLogo(websiteUrl: string, companyName: string): Promise<string | null> {
  const cached = getCachedLogo(companyName);
  if (cached) return cached;

  const domain = extractDomain(websiteUrl);
  if (!domain) return null;

  const apiKey = import.meta.env.VITE_BRANDFETCH_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(`https://api.brandfetch.io/v2/brands/${domain}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return null;

    const data = await res.json();
    const logos = data?.logos || [];
    // Prefer 'logo' type, then 'icon', then first available
    const logo = logos.find((l: any) => l.type === 'logo') || logos.find((l: any) => l.type === 'icon') || logos[0];
    const logoSrc = logo?.formats?.[0]?.src;
    if (logoSrc) {
      setCachedLogo(companyName, logoSrc);
      return logoSrc;
    }
    return null;
  } catch {
    return null;
  }
}
