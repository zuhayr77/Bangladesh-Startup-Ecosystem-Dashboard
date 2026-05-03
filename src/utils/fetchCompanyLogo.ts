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
    return null;
  } catch {
    return null;
  }
}

function setCachedLogo(companyName: string, url: string): void {
  try {
    const data: LogoCache = { url, fetchedAt: Date.now() };
    localStorage.setItem(getCacheKey(companyName), JSON.stringify(data));
  } catch {}
}

function extractSlug(profileUrl: string): string | null {
  try {
    const url = new URL(profileUrl.startsWith('http') ? profileUrl : `https://${profileUrl}`);
    const parts = url.pathname.split('/').filter(Boolean);
    // e.g. /company/pathao or /pathao
    return parts[parts.length - 1] || null;
  } catch {
    return null;
  }
}

/**
 * Fetch company logo from LinkedIn or Facebook profile picture using unavatar.io
 */
export async function fetchCompanyLogo(
  linkedinUrl: string,
  facebookUrl: string,
  companyName: string
): Promise<string | null> {
  const cached = getCachedLogo(companyName);
  if (cached) return cached;

  // Try Facebook first via unavatar
  if (facebookUrl) {
    const slug = extractSlug(facebookUrl);
    if (slug) {
      const url = `https://unavatar.io/facebook/${slug}`;
      try {
        const res = await fetch(url, { method: 'HEAD' });
        if (res.ok) {
          setCachedLogo(companyName, url);
          return url;
        }
      } catch {}
    }
  }

  // Fallback to LinkedIn
  if (linkedinUrl) {
    const slug = extractSlug(linkedinUrl);
    if (slug) {
      const url = `https://unavatar.io/linkedin/${slug}`;
      try {
        const res = await fetch(url, { method: 'HEAD' });
        if (res.ok) {
          setCachedLogo(companyName, url);
          return url;
        }
      } catch {}
    }
  }

  return null;
}
