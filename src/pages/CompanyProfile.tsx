import { useParams, useNavigate } from "react-router-dom";
import { useSheetData, useCompanyDB, formatUSD, Deal } from "@/hooks/useSheetData";
import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, AreaChart, Area, LineChart, Line,
} from "recharts";

const BLUE_SHADES = [
  '#002D62', '#0c2a4b', '#1B4A8C', '#2E6EB5', '#4A9BE8',
  '#7EC8F5', '#aee8fb', '#b0d9f7', '#c8e6ff', '#d1e9ff',
];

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

  const companyName = name ? decodeURIComponent(name) : '';

  const companyDeals = useMemo(() => {
    if (!allDeals) return [];
    return allDeals.filter(d => d.company === companyName);
  }, [allDeals, companyName]);

  const companyDBRecord = useMemo(() => {
    if (!companyDBData?.length) return null;
    return companyDBData.find(r => {
      const n = (r['Company'] || r['company'] || r['Name'] || r['name'] || '').toString().trim();
      return n.toLowerCase() === companyName.toLowerCase();
    }) || null;
  }, [companyDBData, companyName]);

  const logoUrl = useMemo(() => {
    if (!companyDBRecord) return null;
    const candidates = ['Logo', 'logo', 'Logo_1', 'Logo (base)', 'Logo (base)_1'];
    for (const key of candidates) {
      const val = (companyDBRecord[key] || '').toString().trim();
      if (!val) continue;
      if (val.startsWith('data:image')) return val;
      if (val.startsWith('/9j/') || val.startsWith('iVBOR')) return `data:image/jpeg;base64,${val}`;
      // Convert Google Drive share links to direct image URLs
      const driveMatch = val.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (driveMatch) return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
      if (val.startsWith('http')) return val;
    }
    return null;
  }, [companyDBRecord]);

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
    const investors = [...new Set(companyDeals.flatMap(d => d.investors ? d.investors.split(',').map(s => s.trim()) : []).filter(Boolean))];
    const leadInvestors = [...new Set(companyDeals.map(d => d.leadInvestor).filter(Boolean))];
    const focus = companyDeals[0]?.focus || '';

    return { name: companyName, totalFunding, dealCount: companyDeals.length, sectors, rounds, years, investors, leadInvestors, focus };
  }, [companyDeals, companyName]);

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
          <button onClick={() => navigate('/')} className="mt-4 text-sm underline" style={{ color: '#2E6EB5', fontFamily: 'Lato' }}>← Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const dbFields = companyDBRecord
    ? Object.entries(companyDBRecord)
        .filter(([k, v]) => v && !EXCLUDE_FIELDS.has(k) && !EXCLUDE_FIELDS.has(k.replace(/_\d+$/, '')) && v.toString().trim() !== '' && v.toString().trim() !== 'Link')
        .map(([k, v]) => [k.replace(/_\d+$/, ''), v] as [string, any])
    : [];

  // Use DB round, fallback to deal flow current round
  const currentRound = dbInfo.round || (profile.rounds.length > 0 ? profile.rounds[profile.rounds.length - 1] : '');
  const foundedYear = dbInfo.foundedYear || profile.years[0] || '';
  const sectorDisplay = dbInfo.sector || profile.sectors[0] || '';
  const stageDisplay = dbInfo.stage || '';

  // Build focus/sector pills
  const pills: string[] = [];
  if (sectorDisplay) pills.push(sectorDisplay);
  if (dbInfo.secondarySector) pills.push(dbInfo.secondarySector);
  if (dbInfo.focus && dbInfo.focus !== sectorDisplay) pills.push(dbInfo.focus);
  if (profile.focus && !pills.includes(profile.focus)) pills.push(profile.focus);

  // Check if social links are actual URLs vs just "Link"
  const hasWebsite = dbInfo.website && dbInfo.website !== 'Link' && dbInfo.website.startsWith('http');
  const hasFacebook = dbInfo.facebook && dbInfo.facebook !== 'Link' && dbInfo.facebook.startsWith('http');
  const hasLinkedin = dbInfo.linkedin && dbInfo.linkedin !== 'Link' && dbInfo.linkedin.startsWith('http');

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        <button onClick={() => navigate('/')} className="mb-4 text-sm flex items-center gap-1" style={{ color: '#2E6EB5', fontFamily: 'Lato' }}>
          ← Back to Dashboard
        </button>

        {/* Bio header — Crunchbase style */}
        <div className="dash-card mb-6">
          <div className="flex items-start gap-5">
            {/* Logo */}
            <div className="flex-shrink-0 w-[90px] h-[90px] rounded-lg overflow-hidden border flex items-center justify-center bg-white" style={{ borderColor: '#e0e8f0' }}>
              {logoUrl ? (
                <img src={logoUrl} alt={profile.name} className="w-full h-full object-contain p-1" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ background: '#f0f6fb', color: '#002D62', fontFamily: 'Lato', fontSize: 32, fontWeight: 700 }}>
                  {profile.name.charAt(0)}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              {/* Company name */}
              <h1 className="font-bold font-body" style={{ color: '#0c2a4b', fontSize: 26 }}>{profile.name}</h1>

              {/* Description */}
              {description && (
                <p className="mt-1.5" style={{ color: '#333', fontFamily: 'Lato', fontSize: 13, lineHeight: 1.5 }}>{description}</p>
              )}

              {/* Meta row with icons */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3" style={{ fontSize: 12, fontFamily: 'Lato', color: '#333' }}>
                {foundedYear && (
                  <span className="flex items-center gap-1.5"><IconCalendar /> Founded: {foundedYear}</span>
                )}
                {sectorDisplay && (
                  <span className="flex items-center gap-1.5"><IconSector /> {sectorDisplay}</span>
                )}
                {stageDisplay && (
                  <span className="flex items-center gap-1.5"><IconStage /> {stageDisplay}</span>
                )}
                {currentRound && (
                  <span className="flex items-center gap-1.5"><IconRound /> {currentRound}</span>
                )}
                {hasWebsite && (
                  <a href={dbInfo.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline" style={{ color: '#333' }}>
                    <IconGlobe /> Website
                  </a>
                )}
                {hasFacebook && (
                  <a href={dbInfo.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline" style={{ color: '#333' }}>
                    <IconFacebook /> Facebook
                  </a>
                )}
                {hasLinkedin && (
                  <a href={dbInfo.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline" style={{ color: '#333' }}>
                    <IconLinkedin /> LinkedIn
                  </a>
                )}
              </div>

              {/* Pills — white background, light border */}
              {pills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {pills.map(p => (
                    <span key={p} className="px-3 py-1 rounded-full text-xs" style={{ background: '#f0f6fb', color: '#0c2a4b', fontFamily: 'Lato', border: '1px solid #d1e9ff' }}>{p}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Key stats right */}
            <div className="hidden lg:flex gap-6 flex-shrink-0 pt-2">
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: '#002D62', fontFamily: 'Lato' }}>{formatUSD(profile.totalFunding)}</div>
                <div className="text-xs" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Total Funding</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.dealCount}</div>
                <div className="text-xs" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Deals</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main content with sidebar */}
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="hidden lg:block w-48 flex-shrink-0">
            <div className="sticky top-6 space-y-1">
              {SECTIONS.map(sec => (
                <button
                  key={sec.id}
                  onClick={() => scrollTo(sec.id)}
                  className="block w-full text-left px-3 py-2 rounded text-sm transition-colors"
                  style={{
                    fontFamily: 'Lato',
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

          {/* Content */}
          <div className="flex-1 space-y-6">
            {/* Overview */}
            <div id="overview">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Overview</h2>

              {/* Details from Company Database */}
              {(dbFields.length > 0 || dbInfo.founder) && (
                <div className="dash-card mb-4">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Details</h3>
                  <table className="w-full text-sm font-body" style={{ borderCollapse: 'collapse' }}>
                    <tbody>
                      {dbInfo.founder && (
                        <tr className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: '#fafcfe' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato', width: 140 }}>Founder</td>
                          <td className="py-1.5 text-sm" style={{ color: '#333', fontFamily: 'Lato' }}>{dbInfo.founder}</td>
                        </tr>
                      )}
                      {dbInfo.coFounders && (
                        <tr className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: '#fff' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato', width: 140 }}>Co-Founders</td>
                          <td className="py-1.5 text-sm" style={{ color: '#333', fontFamily: 'Lato' }}>{dbInfo.coFounders}</td>
                        </tr>
                      )}
                      {dbFields.map(([key, value], i) => (
                        <tr key={key} className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: (i + (dbInfo.founder ? 1 : 0) + (dbInfo.coFounders ? 1 : 0)) % 2 === 0 ? '#fafcfe' : '#fff' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato', width: 140 }}>{key}</td>
                          <td className="py-1.5 text-sm" style={{ color: '#333', fontFamily: 'Lato' }}>{String(value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Key metrics cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="dash-card text-center">
                  <div className="text-xs uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Sectors</div>
                  <div className="text-lg font-bold mt-1" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.sectors.length}</div>
                </div>
                <div className="dash-card text-center">
                  <div className="text-xs uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Rounds</div>
                  <div className="text-lg font-bold mt-1" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.rounds.length}</div>
                </div>
                <div className="dash-card text-center">
                  <div className="text-xs uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Investors</div>
                  <div className="text-lg font-bold mt-1" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.investors.length}</div>
                </div>
                <div className="dash-card text-center">
                  <div className="text-xs uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Founded</div>
                  <div className="text-lg font-bold mt-1" style={{ color: '#002D62', fontFamily: 'Lato' }}>{foundedYear || 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* Funding Charts */}
            <div id="funding">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding by Round</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={fundingByRound} layout="vertical" barCategoryGap="25%">
                      <XAxis type="number" tickFormatter={(v) => formatUSD(v)} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
                      <YAxis dataKey="round" type="category" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} width={80} />
                      <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
                      <Bar dataKey="amount" radius={[0, 3, 3, 0]}>
                        {fundingByRound.map((_, i) => <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding Timeline</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={fundingTimeline} barCategoryGap="25%">
                      <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatUSD(v)} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
                      <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
                      <Bar dataKey="amount" radius={[3, 3, 0, 0]}>
                        {fundingTimeline.map((_, i) => <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Cumulative Funding</h3>
                  <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={cumulativeFunding} margin={{ top: 30, right: 10, bottom: 0, left: 10 }}>
                      <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatUSD(v)} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} domain={[0, 'auto']} />
                      <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
                      <Area type="monotone" dataKey="cumulative" stroke="#002D62" fill="#002D62" fillOpacity={0.2} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Investment Source</h3>
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width="50%" height={200}>
                      <PieChart>
                        <Pie data={sourcePie} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value" paddingAngle={2}>
                          {sourcePie.map((_, i) => <Cell key={i} fill={i === 0 ? '#002D62' : '#4A9BE8'} />)}
                        </Pie>
                        <Tooltip formatter={(v: number) => formatUSD(v)} contentStyle={{ fontFamily: 'Lato', fontSize: 13, borderRadius: 8, border: '1px solid #e0e8f0' }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-col gap-2">
                      {sourcePie.map((item, i) => (
                        <div key={item.name} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-sm" style={{ background: i === 0 ? '#002D62' : '#4A9BE8' }} />
                          <span style={{ fontSize: 12, fontFamily: 'Lato', color: '#333' }}>{item.name}: {formatUSD(item.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Investors */}
            <div id="investors">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Investors</h2>
              <div className="dash-card">
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase mb-2" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Lead Investors</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.leadInvestors.map(inv => (
                      <span key={inv} className="px-3 py-1 rounded-full text-sm" style={{ background: '#002D62', color: '#fff', fontFamily: 'Lato' }}>{inv}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase mb-2" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>All Investors</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.investors.slice(0, 30).map(inv => (
                      <span key={inv} className="px-2 py-0.5 rounded text-xs" style={{ background: '#e6f8ff', color: '#0c2a4b', fontFamily: 'Lato' }}>{inv}</span>
                    ))}
                    {profile.investors.length > 30 && (
                      <span className="text-xs" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>+{profile.investors.length - 30} more</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Deal history table */}
            <div id="deals">
              <h2 className="text-lg font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Deal History</h2>
              <div className="dash-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-body">
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e0e8f0' }}>
                        <th className="text-left py-2 text-xs font-semibold uppercase" style={{ color: '#6c6c6c' }}>Date</th>
                        <th className="text-left py-2 text-xs font-semibold uppercase" style={{ color: '#6c6c6c' }}>Round</th>
                        <th className="text-right py-2 text-xs font-semibold uppercase" style={{ color: '#6c6c6c' }}>Amount</th>
                        <th className="text-left py-2 text-xs font-semibold uppercase" style={{ color: '#6c6c6c' }}>Lead Investor</th>
                        <th className="text-left py-2 text-xs font-semibold uppercase" style={{ color: '#6c6c6c' }}>Source</th>
                        <th className="text-left py-2 text-xs font-semibold uppercase" style={{ color: '#6c6c6c' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {companyDeals.sort((a, b) => (b.year || '').localeCompare(a.year || '')).map((deal, i) => (
                        <tr key={deal.dealId || i} className="dash-hoverable transition-colors" style={{ borderBottom: '1px solid #e0e8f0', background: i % 2 === 0 ? '#f0f6fb' : '#fff' }}>
                          <td className="py-2" style={{ color: '#333', fontSize: 12 }}>{deal.date || `${deal.year} ${deal.quarter}`}</td>
                          <td className="py-2" style={{ color: '#333', fontSize: 12 }}>{deal.round}</td>
                          <td className="py-2 text-right font-medium" style={{ color: '#0c2a4b', fontSize: 12 }}>{formatUSD(deal.amountUSD)}</td>
                          <td className="py-2" style={{ color: '#333', fontSize: 12 }}>{deal.leadInvestor || '—'}</td>
                          <td className="py-2" style={{ color: '#333', fontSize: 12 }}>{deal.investmentSource}</td>
                          <td className="py-2" style={{ color: '#333', fontSize: 12 }}>{deal.announcement}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;
