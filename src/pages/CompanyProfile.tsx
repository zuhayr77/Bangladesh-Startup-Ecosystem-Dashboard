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

// Fields to exclude from details table
const EXCLUDE_FIELDS = new Set([
  'Logo', 'logo', 'Company', 'company', 'Name', 'name',
  'Description', 'description', 'Bio', 'bio',
  'Facebook', 'facebook', 'LinkedIn', 'linkedin', 'Linkedin',
  'Website', 'website', 'URL', 'url', 'Twitter', 'twitter',
]);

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
    return companyDBRecord['Logo'] || companyDBRecord['logo'] || null;
  }, [companyDBRecord]);

  const description = useMemo(() => {
    if (!companyDBRecord) return '';
    return companyDBRecord['Description'] || companyDBRecord['description'] || companyDBRecord['Bio'] || companyDBRecord['bio'] || '';
  }, [companyDBRecord]);

  const socialLinks = useMemo(() => {
    if (!companyDBRecord) return { website: '', linkedin: '', facebook: '' };
    return {
      website: (companyDBRecord['Website'] || companyDBRecord['website'] || companyDBRecord['URL'] || companyDBRecord['url'] || '').toString(),
      linkedin: (companyDBRecord['LinkedIn'] || companyDBRecord['linkedin'] || companyDBRecord['Linkedin'] || '').toString(),
      facebook: (companyDBRecord['Facebook'] || companyDBRecord['facebook'] || '').toString(),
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
    const sources = [...new Set(companyDeals.map(d => d.investmentSource).filter(Boolean))];
    const focus = companyDeals[0]?.focus || '';

    return {
      name: companyName,
      totalFunding,
      dealCount: companyDeals.length,
      sectors,
      rounds,
      years,
      investors,
      leadInvestors,
      sources,
      focus,
      firstYear: years[0] || 'N/A',
      lastYear: years[years.length - 1] || 'N/A',
    };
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
    return fundingTimeline.map(d => {
      cum += d.amount;
      return { year: d.year, cumulative: cum };
    });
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

  // Filter DB fields for the details table — exclude social/logo/name/bio
  const dbFields = companyDBRecord
    ? Object.entries(companyDBRecord).filter(([k, v]) => v && !EXCLUDE_FIELDS.has(k))
    : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {/* Back button */}
        <button onClick={() => navigate('/')} className="mb-4 text-sm flex items-center gap-1" style={{ color: '#2E6EB5', fontFamily: 'Lato' }}>
          ← Back to Dashboard
        </button>

        {/* Bio header — Crunchbase-style */}
        <div className="dash-card mb-6">
          <div className="flex items-start gap-5">
            {/* Logo */}
            <div className="flex-shrink-0 w-[80px] h-[80px] rounded-lg overflow-hidden border flex items-center justify-center bg-white" style={{ borderColor: '#e0e8f0' }}>
              {logoUrl ? (
                <img src={logoUrl} alt={profile.name} className="w-full h-full object-contain p-1" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ background: '#f0f6fb', color: '#002D62', fontFamily: 'Lato', fontSize: 28, fontWeight: 700 }}>
                  {profile.name.charAt(0)}
                </div>
              )}
            </div>

            {/* Name, description, meta, social */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold font-body" style={{ color: '#0c2a4b' }}>{profile.name}</h1>
                {/* Social links */}
                <div className="flex items-center gap-2">
                  {socialLinks.website && (
                    <a href={socialLinks.website.startsWith('http') ? socialLinks.website : `https://${socialLinks.website}`} target="_blank" rel="noopener noreferrer" title="Website">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6c6c6c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                    </a>
                  )}
                  {socialLinks.linkedin && (
                    <a href={socialLinks.linkedin.startsWith('http') ? socialLinks.linkedin : `https://${socialLinks.linkedin}`} target="_blank" rel="noopener noreferrer" title="LinkedIn">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="#0077B5"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                    </a>
                  )}
                  {socialLinks.facebook && (
                    <a href={socialLinks.facebook.startsWith('http') ? socialLinks.facebook : `https://${socialLinks.facebook}`} target="_blank" rel="noopener noreferrer" title="Facebook">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    </a>
                  )}
                </div>
              </div>

              {description && (
                <p className="mt-2 text-sm" style={{ color: '#333', fontFamily: 'Lato', lineHeight: 1.5 }}>{description}</p>
              )}

              {/* Meta info row */}
              <div className="flex flex-wrap items-center gap-4 mt-3" style={{ fontSize: 13, fontFamily: 'Lato', color: '#6c6c6c' }}>
                <span>📍 {profile.sources.join(', ') || 'Bangladesh'}</span>
                <span>🏷️ {profile.rounds.join(', ')}</span>
                <span>📅 {profile.firstYear}–{profile.lastYear}</span>
              </div>

              {/* Sector tags */}
              <div className="flex flex-wrap gap-2 mt-3">
                {profile.sectors.map(s => (
                  <span key={s} className="px-3 py-1 rounded-full text-xs" style={{ background: '#e6f8ff', color: '#0c2a4b', fontFamily: 'Lato', border: '1px solid #b0d9f7' }}>{s}</span>
                ))}
                {profile.focus && (
                  <span className="px-3 py-1 rounded-full text-xs" style={{ background: '#002D62', color: '#fff', fontFamily: 'Lato' }}>{profile.focus}</span>
                )}
              </div>
            </div>

            {/* Key stats on right */}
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
              
              {/* Details from Company Database — compact table */}
              {dbFields.length > 0 && (
                <div className="dash-card mb-4">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Details</h3>
                  <table className="w-full text-sm font-body">
                    <tbody>
                      {dbFields.map(([key, value], i) => (
                        <tr key={key} className="dash-hoverable" style={{ borderBottom: '1px solid #f0f6fb', background: i % 2 === 0 ? '#fafcfe' : '#fff' }}>
                          <td className="py-1.5 pr-4 text-xs font-semibold uppercase w-[35%]" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>{key}</td>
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
                  <div className="text-xs uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Sources</div>
                  <div className="text-lg font-bold mt-1" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.sources.join(', ') || 'N/A'}</div>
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
                        {fundingByRound.map((_, i) => (
                          <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                        ))}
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
                        {fundingTimeline.map((_, i) => (
                          <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="dash-card">
                  <h3 className="text-sm font-semibold mb-4 font-body" style={{ color: '#0c2a4b' }}>Cumulative Funding</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={cumulativeFunding}>
                      <XAxis dataKey="year" tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatUSD(v)} tick={{ fontSize: 11, fontFamily: 'Lato', fill: '#6c6c6c' }} tickLine={false} axisLine={false} />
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
                          {sourcePie.map((_, i) => (
                            <Cell key={i} fill={i === 0 ? '#002D62' : '#4A9BE8'} />
                          ))}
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
