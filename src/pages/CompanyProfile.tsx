import { useParams, useNavigate } from "react-router-dom";
import { useSheetData, useCompanyDB, formatUSD, Deal } from "@/hooks/useSheetData";
import { useMemo, useState, useEffect } from "react";
import { fetchCompanyLogo } from "@/utils/fetchCompanyLogo";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, AreaChart, Area, LineChart, Line,
} from "recharts";
import { DashboardFooter } from "@/components/dashboard/DashboardFooter";
import { useChartHover } from "@/hooks/useChartHover";

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

const profileTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #e0e8f0', borderRadius: 8, padding: 10, fontFamily: 'Inter', fontSize: 13 }}>
      {label !== undefined && <p style={{ fontWeight: 700, color: '#073763', margin: '0 0 4px 0' }}>{label}</p>}
      {payload.map((p: any, idx: number) => (
        <p key={idx} style={{ color: '#073763', margin: 0 }}>
          {p.name || p.dataKey} : <span style={{ color: '#1B4A8C', fontWeight: 600 }}>{typeof p.value === 'number' ? formatUSD(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  );
};

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'funding', label: 'Funding' },
  { id: 'investors', label: 'Investors' },
  { id: 'deals', label: 'Deal History' },
];

const EXCLUDE_FIELDS = new Set([
  'Logo', 'logo', 'Logo (base)', 'Company', 'company', 'Name', 'name',
  'Description', 'description', 'Bio', 'bio',
  'Facebook', 'facebook', 'LinkedIn', 'linkedin', 'Linkedin',
  'Website', 'website', 'URL', 'url', 'Twitter', 'twitter',
  'Founded Year', 'Sector', 'Secondary Sector', 'Stage', 'Round',
  'Company Type', 'Founder', 'Co-Founder(s)',
]);

const IconCalendar = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
);
const IconSector = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);
const IconStage = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
);
const IconRound = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
);
const IconGlobe = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
);
const IconFacebook = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
);
const IconLinkedin = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#073763" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
);

const CompanyProfile = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const { data: allDeals, isLoading } = useSheetData();
  const { data: companyDBData } = useCompanyDB();
  const [activeSection, setActiveSection] = useState('overview');
  const [hoveredPill, setHoveredPill] = useState<string | null>(null);
  const [hoveredKpi, setHoveredKpi] = useState<number | null>(null);
  useChartHover();

  useEffect(() => {
    window.parent.postMessage({ type: 'scrollToTop' }, '*');
    setTimeout(() => {
      window.parent.postMessage({
        type: 'setHeight',
        height: document.documentElement.scrollHeight
      }, '*');
    }, 300);
  }, []);

  const companyName = name ? decodeURIComponent(name) : '';

  const companyDeals = useMemo(() => {
    if (!allDeals) return [];
    return allDeals.filter(d => d.company === companyName);
  }, [allDeals, companyName]);

  // Deals excluding undisclosed amounts/announcements — used for investor lists & deal history
  const disclosedDeals = useMemo(() => {
    return companyDeals.filter(d => {
      const ann = (d.announcement || '').toString().toLowerCase();
      if (ann.includes('undisclosed')) return false;
      if (!d.amountUSD || d.amountUSD <= 0) return false;
      return true;
    });
  }, [companyDeals]);

  const companyDBRecord = useMemo(() => {
    if (!companyDBData?.length) return null;
    // Try exact match first, then startsWith match for cases like "ShareTrip" vs "ShareTrip Ltd"
    const exactMatch = companyDBData.find(r => {
      const n = (r['Company'] || r['company'] || r['Name'] || r['name'] || '').toString().trim();
      return n.toLowerCase() === companyName.toLowerCase();
    });
    if (exactMatch) return exactMatch;
    return companyDBData.find(r => {
      const n = (r['Company'] || r['company'] || r['Name'] || r['name'] || '').toString().trim();
      return n.toLowerCase().startsWith(companyName.toLowerCase()) || companyName.toLowerCase().startsWith(n.toLowerCase());
    }) || null;
  }, [companyDBData, companyName]);


  // Check for explicit logo in DB (non-empty, non-base64-blank)
  const dbLogoUrl = useMemo(() => {
    if (!companyDBRecord) return null;
    const candidates = ['Logo', 'logo', 'Logo_1', 'Logo (base)', 'Logo (base)_1'];
    for (const key of candidates) {
      const val = (companyDBRecord[key] || '').toString().trim();
      if (!val) continue;
      if (val.startsWith('data:image')) return val;
      if (val.startsWith('/9j/') || val.startsWith('iVBOR')) return `data:image/jpeg;base64,${val}`;
      const driveMatch = val.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (driveMatch) return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
      if (val.startsWith('http')) return val;
    }
    return null;
  }, [companyDBRecord]);

  // Fetch logo from LinkedIn/Facebook profile picture via unavatar.io
  const [socialLogo, setSocialLogo] = useState<string | null>(null);

  useEffect(() => {
    if (!companyDBRecord) return;
    const linkedinUrl = (companyDBRecord['LinkedIn'] || companyDBRecord['linkedin'] || companyDBRecord['Linkedin'] || '').toString().trim();
    const facebookUrl = (companyDBRecord['Facebook'] || companyDBRecord['facebook'] || '').toString().trim();
    if (!linkedinUrl && !facebookUrl) return;

    // Clear stale cache that may contain bad unavatar URLs
    const cacheKey = `logo_${companyName.toLowerCase().replace(/\s+/g, '_')}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached && cached.includes('unavatar.io/facebook')) {
      localStorage.removeItem(cacheKey);
    }

    let cancelled = false;
    fetchCompanyLogo(linkedinUrl, facebookUrl, companyName).then(url => {
      if (!cancelled && url) setSocialLogo(url);
    });
    return () => { cancelled = true; };
  }, [companyDBRecord, companyName]);

  // Prefer social media logo (LinkedIn/Facebook), fall back to DB logo
  const logoUrl = socialLogo || dbLogoUrl;

  const description = useMemo(() => {
    if (!companyDBRecord) return '';
    return companyDBRecord['Description'] || companyDBRecord['description'] || companyDBRecord['Bio'] || companyDBRecord['bio'] || '';
  }, [companyDBRecord]);

  const dbInfo = useMemo(() => {
    if (!companyDBRecord) return { foundedYear: '', sector: '', stage: '', round: '', website: '', facebook: '', linkedin: '', founder: '', coFounders: '', focus: '', secondarySector: '' };
    return {
      foundedYear: (companyDBRecord['Founded Year'] || '').toString(),
      sector: (companyDBRecord['Sector'] || '').toString(),
      stage: (companyDBRecord['Stage'] || '').toString(),
      round: (companyDBRecord['Round'] || '').toString(),
      website: (companyDBRecord['Website'] || companyDBRecord['website'] || '').toString(),
      facebook: (companyDBRecord['Facebook'] || companyDBRecord['facebook'] || '').toString(),
      linkedin: (companyDBRecord['LinkedIn'] || companyDBRecord['linkedin'] || companyDBRecord['Linkedin'] || '').toString(),
      founder: (companyDBRecord['Founder'] || '').toString(),
      coFounders: (companyDBRecord['Co-Founder(s)'] || '').toString(),
      focus: (companyDBRecord['Focus'] || '').toString(),
      secondarySector: (companyDBRecord['Secondary Sector'] || '').toString(),
    };
  }, [companyDBRecord]);

  const profile = useMemo(() => {
    if (!companyDeals.length) return null;
    const totalFunding = companyDeals.reduce((s, d) => s + d.amountUSD, 0);
    const sectors = [...new Set(companyDeals.map(d => d.sector).filter(Boolean))];
    const rounds = [...new Set(companyDeals.map(d => d.round).filter(Boolean))];
    const years = [...new Set(companyDeals.map(d => d.year).filter(Boolean))].sort();
    const investors = [...new Set(disclosedDeals.flatMap(d => d.investors ? d.investors.split(',').map(s => s.trim()) : []).filter(Boolean))];
    const leadInvestors = [...new Set(disclosedDeals.map(d => d.leadInvestor).filter(Boolean))];
    const focus = companyDeals[0]?.focus || '';
    return { name: companyName, totalFunding, dealCount: companyDeals.length, sectors, rounds, years, investors, leadInvestors, focus };
  }, [companyDeals, disclosedDeals, companyName]);

  const fundingByRound = useMemo(() => {
    const rounds: Record<string, number> = {};
    companyDeals.forEach(d => { if (d.round) rounds[d.round] = (rounds[d.round] || 0) + d.amountUSD; });
    return Object.entries(rounds).sort((a, b) => b[1] - a[1]).map(([round, amount]) => ({ round, amount }));
  }, [companyDeals]);

  const fundingTimeline = useMemo(() => {
    const years: Record<string, number> = {};
    companyDeals.forEach(d => { if (d.year) years[d.year] = (years[d.year] || 0) + d.amountUSD; });
    return Object.entries(years).sort((a, b) => a[0].localeCompare(b[0])).map(([year, amount]) => ({ year, amount }));
  }, [companyDeals]);

  const cumulativeFunding = useMemo(() => {
    let cum = 0;
    return fundingTimeline.map(d => { cum += d.amount; return { year: d.year, cumulative: cum }; });
  }, [fundingTimeline]);

  const sourcePie = useMemo(() => {
    const sources: Record<string, number> = {};
    companyDeals.forEach(d => {
      const src = d.investmentSource || 'Other';
      sources[src] = (sources[src] || 0) + d.amountUSD;
    });
    return Object.entries(sources).map(([name, value]) => ({ name, value }));
  }, [companyDeals]);

  const scrollTo = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBackToDashboard = () => {
    window.parent.postMessage({ type: 'restoreScroll' }, '*');
    setTimeout(() => {
      window.parent.postMessage({
        type: 'setHeight',
        height: document.documentElement.scrollHeight
      }, '*');
    }, 300);
    navigate('/', { state: { scrollToSection: 'company-investor-section' } });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg font-body" style={{ color: '#0c2a4b' }}>Company not found</p>
          <button onClick={handleBackToDashboard} className="mt-4 text-sm underline" style={{ color: '#2E6EB5', fontFamily: 'Inter' }}>← Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const dbFields = companyDBRecord
    ? Object.entries(companyDBRecord)
        .filter(([k, v]) => v && !EXCLUDE_FIELDS.has(k) && !EXCLUDE_FIELDS.has(k.replace(/_\d+$/, '')) && v.toString().trim() !== '' && v.toString().trim() !== 'Link')
        .map(([k, v]) => [k.replace(/_\d+$/, ''), v] as [string, any])
    : [];

  const currentRound = dbInfo.round || (profile.rounds.length > 0 ? profile.rounds[profile.rounds.length - 1] : '');
  const foundedYear = dbInfo.foundedYear || profile.years[0] || '';
  const sectorDisplay = dbInfo.sector || profile.sectors[0] || '';
  const stageDisplay = dbInfo.stage || '';

  const pills: string[] = [];
  if (sectorDisplay) pills.push(sectorDisplay);
  if (dbInfo.secondarySector) pills.push(dbInfo.secondarySector);
  if (dbInfo.focus && dbInfo.focus !== sectorDisplay) pills.push(dbInfo.focus);
  if (profile.focus && !pills.includes(profile.focus)) pills.push(profile.focus);

  const hasWebsite = dbInfo.website && dbInfo.website !== 'Link' && dbInfo.website.startsWith('http');
  const hasFacebook = dbInfo.facebook && dbInfo.facebook !== 'Link' && dbInfo.facebook.startsWith('http');
  const hasLinkedin = dbInfo.linkedin && dbInfo.linkedin !== 'Link' && dbInfo.linkedin.startsWith('http');

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        <button onClick={handleBackToDashboard} className="mb-4 text-sm flex items-center gap-1" style={{ color: '#2E6EB5', fontFamily: 'Inter' }}>
          ← Back to Dashboard
        </button>

        {/* Bio header */}
        <div className="dash-card mb-6">
          <div className="flex items-start gap-5">
            <div className="flex-shrink-0 w-[90px] h-[90px] rounded-lg overflow-hidden border flex items-center justify-center bg-white" style={{ borderColor: '#e0e8f0' }}>
              {logoUrl ? (
                <img src={logoUrl} alt={profile.name} className="w-full h-full object-contain p-1" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ background: '#002d62', color: '#ffffff', fontFamily: 'Inter', fontSize: 28, fontWeight: 700, letterSpacing: 1 }}>
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold font-body" style={{ color: '#0c2a4b', fontSize: 26 }}>{profile.name}</h1>
              {description && (
                <p className="mt-1.5" style={{ color: '#333', fontFamily: 'Inter', fontSize: 13, lineHeight: 1.5 }}>{description}</p>
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3" style={{ fontSize: 12, fontFamily: 'Inter', color: '#333' }}>
                {foundedYear && <span className="flex items-center gap-1.5"><IconCalendar /> Founded: {foundedYear}</span>}
                {sectorDisplay && <span className="flex items-center gap-1.5"><IconSector /> {sectorDisplay}</span>}
                {stageDisplay && <span className="flex items-center gap-1.5"><IconStage /> {stageDisplay}</span>}
                {currentRound && <span className="flex items-center gap-1.5"><IconRound /> {currentRound}</span>}
                {hasWebsite && <a href={dbInfo.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline" style={{ color: '#333' }}><IconGlobe /> Website</a>}
                {hasFacebook && <a href={dbInfo.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline" style={{ color: '#333' }}><IconFacebook /> Facebook</a>}
                {hasLinkedin && <a href={dbInfo.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline" style={{ color: '#333' }}><IconLinkedin /> LinkedIn</a>}
              </div>
              {pills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {pills.map(p => {
                    const isHover = hoveredPill === p;
                    return (
                      <span
                        key={p}
                        onMouseEnter={() => setHoveredPill(p)}
                        onMouseLeave={() => setHoveredPill(null)}
                        className="px-3 py-1 rounded-full text-xs"
                        style={{
                          background: isHover ? '#bbf2ff' : '#073763',
                          color: isHover ? '#073763' : '#bbf2ff',
                          fontFamily: 'Inter',
                          fontWeight: 600,
                          border: '1px solid #073763',
                          cursor: 'pointer',
                          transform: isHover ? 'scale(1.06)' : 'scale(1)',
                          transition: 'transform 0.18s ease, background 0.18s, color 0.18s',
                        }}
                      >
                        {p}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main content with sidebar */}
        <div className="flex gap-6">
          <div className="hidden lg:block w-48 flex-shrink-0">
            <div className="sticky top-6 space-y-1">
              {SECTIONS.map(sec => (
                <button
                  key={sec.id}
                  onClick={() => scrollTo(sec.id)}
                  className="block w-full text-left px-3 py-2 rounded text-sm transition-colors"
                  style={{
                    fontFamily: 'Inter',
                    fontWeight: activeSection === sec.id ? 700 : 400,
                    color: activeSection === sec.id ? '#002D62' : '#6c6c6c',
                    background: activeSection === sec.id ? '#e6f8ff' : 'transparent',
                    borderLeft: activeSection === sec.id ? '3px solid #002D62' : '3px solid transparent',
                  }}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-6">
            {/* Overview */}
            <div id="overview">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Overview</h2>
              {(dbFields.length > 0 || dbInfo.founder) && (
                <div className="dash-card mb-4">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Details</h3>
                  <table className="w-full text-sm font-body" style={{ borderCollapse: 'collapse' }}>
                    <tbody>
                      {dbInfo.founder && (
                        <tr className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: '#fafcfe' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Inter', width: 140 }}>Founder</td>
                          <td className="py-1.5 text-sm" style={{ color: '#333', fontFamily: 'Inter' }}>{dbInfo.founder}</td>
                        </tr>
                      )}
                      {dbInfo.coFounders && (
                        <tr className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: '#fff' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Inter', width: 140 }}>Co-Founders</td>
                          <td className="py-1.5 text-sm" style={{ color: '#333', fontFamily: 'Inter' }}>{dbInfo.coFounders}</td>
                        </tr>
                      )}
                      {dbFields.map(([key, value], i) => (
                        <tr key={key} className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: (i + (dbInfo.founder ? 1 : 0) + (dbInfo.coFounders ? 1 : 0)) % 2 === 0 ? '#fafcfe' : '#fff' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Inter', width: 140 }}>{key}</td>
                          <td className="py-1.5 text-sm" style={{ color: '#333', fontFamily: 'Inter' }}>{String(value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Total Funding', value: formatUSD(profile.totalFunding) },
                  { label: 'Total Deals', value: profile.dealCount.toLocaleString() },
                  { label: 'Sectors', value: profile.sectors.length.toLocaleString() },
                  { label: 'Investors', value: profile.investors.length.toLocaleString() },
                ].map((box, i) => {
                  const isHover = hoveredKpi === i;
                  const hoverColor = '#bbf2ff';
                  return (
                    <div
                      key={box.label}
                      className="dash-kpi flex flex-col items-center justify-center gap-3 p-3 text-center"
                      style={{
                        transition: 'transform 0.2s ease-out, color 0.2s ease-out, box-shadow 0.2s ease-out',
                        cursor: 'pointer',
                        transform: isHover ? 'scale(1.05)' : 'scale(1)',
                        boxShadow: isHover ? `inset 0 0 0 2px ${hoverColor}` : 'inset 0 0 0 1px #073763',
                        borderRadius: 8,
                        minHeight: 84,
                      }}
                      onMouseEnter={() => setHoveredKpi(i)}
                      onMouseLeave={() => setHoveredKpi(null)}
                    >
                      <span className="dash-kpi-label leading-tight whitespace-nowrap" style={{ fontSize: '0.8rem', color: isHover ? hoverColor : undefined, transition: 'color 0.2s' }}>{box.label}</span>
                      <span className="dash-kpi-value whitespace-nowrap" style={{ fontSize: '1.5rem', fontWeight: 700, color: isHover ? hoverColor : undefined, transition: 'color 0.2s' }}>{box.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Funding */}
            <div id="funding">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Funding by Round</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={fundingByRound} layout="vertical" barCategoryGap="20%" margin={{ top: 5, right: 15, left: 0, bottom: 5 }}>
                      <XAxis
                        type="number"
                        scale="log"
                        domain={[10_000, 1_000_000_000]}
                        ticks={[10_000, 100_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000]}
                        allowDataOverflow
                        tickFormatter={(v: number) => v >= 1_000_000 ? `$${Math.round(v/1_000_000)} Mn` : v >= 1_000 ? `$${Math.round(v/1_000)}k` : `$${v}`}
                        tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis dataKey="round" type="category" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#333' }} tickLine={false} axisLine={false} width={90} />
                      <Tooltip cursor={{ fill: 'rgba(7,55,99,0.06)' }} content={profileTooltip} />
                      <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
                        {fundingByRound.map((_, i) => <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
                </div>
                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Cumulative Funding</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={cumulativeFunding} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                      <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
                      <YAxis
                        scale="log"
                        domain={[10_000, 1_000_000_000]}
                        ticks={[10_000, 100_000, 1_000_000, 10_000_000, 50_000_000, 100_000_000, 500_000_000, 1_000_000_000]}
                        allowDataOverflow
                        tickFormatter={(v: number) => v >= 1_000_000_000 ? `$1000 Mn` : v >= 1_000_000 ? `$${Math.round(v/1_000_000)} Mn` : v >= 1_000 ? `$${Math.round(v/1_000)}k` : `$${v}`}
                        tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip cursor={{ fill: 'rgba(7,55,99,0.06)' }} content={profileTooltip} />
                      <Area type="monotone" dataKey="cumulative" stroke="#002D62" fill="#002D62" fillOpacity={0.15} strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                  <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
                </div>
              </div>
              <div className="dash-card mt-4">
                <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Annual Funding</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={fundingTimeline} barCategoryGap="20%" margin={{ top: 20, right: 10, bottom: 0, left: 0 }}>
                    <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} />
                    <YAxis
                      scale="log"
                      domain={[10_000, 1_000_000_000]}
                      ticks={[10_000, 100_000, 1_000_000, 10_000_000, 50_000_000, 100_000_000, 500_000_000, 1_000_000_000]}
                      allowDataOverflow
                      tickFormatter={(v: number) => v >= 1_000_000_000 ? `$1000 Mn` : v >= 1_000_000 ? `$${Math.round(v/1_000_000)} Mn` : v >= 1_000 ? `$${Math.round(v/1_000)}k` : `$${v}`}
                      tick={{ fontSize: 10, fontFamily: 'Inter', fill: '#6c6c6c' }} tickLine={false} axisLine={false}
                    />
                    <Tooltip cursor={{ fill: 'rgba(7,55,99,0.06)' }} content={profileTooltip} />
                    <Bar dataKey="amount" radius={[3, 3, 0, 0]}>
                      {fundingTimeline.map((_, i) => <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <p className="mt-2 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>Note: Funding axis uses a logarithmic scale</p>
              </div>
            </div>

            {/* Investors */}
            <div id="investors">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Investors</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Investment Source</h3>
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width="55%" height={200}>
                      <PieChart>
                        <Pie data={sourcePie} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={2} dataKey="value" label={false}>
                          {(() => {
                            const sorted = [...sourcePie].sort((a, b) => b.value - a.value);
                            const colorByName: Record<string, string> = {};
                            sorted.forEach((item, i) => {
                              colorByName[item.name] = i === sorted.length - 1 && sorted.length > 1 ? '#bbf2ff' : BLUE_SHADES[i % BLUE_SHADES.length];
                            });
                            return sourcePie.map((item) => <Cell key={item.name} fill={colorByName[item.name]} />);
                          })()}
                        </Pie>
                        <Tooltip cursor={{ fill: 'rgba(7,55,99,0.06)' }} content={profileTooltip} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-col gap-2">
                      {(() => {
                        const sorted = [...sourcePie].sort((a, b) => b.value - a.value);
                        const colorByName: Record<string, string> = {};
                        sorted.forEach((item, i) => {
                          colorByName[item.name] = i === sorted.length - 1 && sorted.length > 1 ? '#bbf2ff' : BLUE_SHADES[i % BLUE_SHADES.length];
                        });
                        return sourcePie.map((item) => (
                          <div key={item.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-sm" style={{ background: colorByName[item.name], border: colorByName[item.name] === '#bbf2ff' ? '1px solid #073763' : 'none' }} />
                            <span style={{ fontSize: 12, fontFamily: 'Inter', color: '#333' }}>{item.name}: {formatUSD(item.value)}</span>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>
                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Lead Investors</h3>
                  <div className="space-y-2">
                    {profile.leadInvestors.map(inv => (
                      <div key={inv} className="flex items-center gap-2 py-1" style={{ borderBottom: '1px solid #f0f6fb' }}>
                        <div className="w-2 h-2 rounded-full" style={{ background: '#002D62' }} />
                        <span style={{ fontSize: 13, fontFamily: 'Inter', color: '#333' }}>{inv}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>
                    Note: Undisclosed deals are not shown.
                  </p>
                </div>
              </div>
            </div>

            {/* Deal History */}
            <div id="deals">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Deal History</h2>
              <div className="dash-card overflow-x-auto">
                <table className="w-full text-sm font-body" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e0e8f0' }}>
                      {['Year', 'Quarter', 'Round', 'Amount', 'Source', 'Lead Investor'].map(h => (
                        <th
                          key={h}
                          className={`py-2 px-2 text-xs font-semibold uppercase tracking-wide ${h === 'Quarter' ? 'text-center' : 'text-left'}`}
                          style={{ color: '#6c6c6c' }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {disclosedDeals
                      .map((deal, i) => (
                        <tr key={deal.dealId || i} className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: i % 2 === 0 ? '#fafcfe' : '#fff' }}>
                          <td className="py-2 px-2" style={{ color: '#333' }}>{deal.year}</td>
                          <td className="py-2 px-2 text-center" style={{ color: '#333' }}>{deal.quarter}</td>
                          <td className="py-2 px-2" style={{ color: '#333' }}>{deal.round}</td>
                          <td className="py-2 px-2 font-medium" style={{ color: '#0c2a4b' }}>{formatUSD(deal.amountUSD)}</td>
                          <td className="py-2 px-2" style={{ color: '#333' }}>{deal.investmentSource}</td>
                          <td className="py-2 px-2" style={{ color: '#333' }}>{deal.leadInvestor}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <p className="mt-3 text-xs italic" style={{ color: '#6c6c6c', fontFamily: 'Inter' }}>
                  Note: Undisclosed deals are not shown.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
      <DashboardFooter />
    </div>
  );
};

export default CompanyProfile;
