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

export function extractLinkedInSlug(linkedinUrl: string): string | null {
  const match = linkedinUrl.match(/linkedin\.com\/(?:company|in)\/([^/?#]+)/);
  return match ? match[1] : null;
}

export async function fetchCompanyLogo(linkedinUrl: string, companyName: string): Promise<string | null> {
  // Check cache first
  const cached = getCachedLogo(companyName);
  if (cached) return cached;

  const slug = extractLinkedInSlug(linkedinUrl);
  if (!slug) return null;

  const apiKey = import.meta.env.VITE_BRANDFETCH_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(`https://api.brandfetch.io/v2/brands/linkedin.com/company/${slug}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return null;

    const data = await res.json();
    const logoSrc = data?.logos?.[0]?.formats?.[0]?.src;
    if (logoSrc) {
      setCachedLogo(companyName, logoSrc);
      return logoSrc;
    }
    return null;
  } catch {
    return null;
  }
}
