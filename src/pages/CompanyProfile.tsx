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
    const logo = companyDBRecord['Logo'] || companyDBRecord['logo'] || '';
    return logo || null;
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

  const dbFields = companyDBRecord ? Object.entries(companyDBRecord).filter(([k, v]) => v && k !== 'Logo' && k !== 'logo' && k !== 'Company' && k !== 'company' && k !== 'Name' && k !== 'name') : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {/* Back button */}
        <button onClick={() => navigate('/')} className="mb-4 text-sm flex items-center gap-1" style={{ color: '#2E6EB5', fontFamily: 'Lato' }}>
          ← Back to Dashboard
        </button>

        {/* Header — larger font */}
        <div className="dash-card mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
            {/* Logo */}
            {logoUrl && (
              <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border" style={{ borderColor: '#e0e8f0' }}>
                <img src={logoUrl} alt={profile.name} className="w-full h-full object-contain" />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-3xl font-bold font-body" style={{ color: '#0c2a4b' }}>{profile.name}</h1>
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.sectors.map(s => (
                  <span key={s} className="px-3 py-1 rounded-full text-sm" style={{ background: '#e6f8ff', color: '#0c2a4b', fontFamily: 'Lato', border: '1px solid #b0d9f7' }}>{s}</span>
                ))}
                {profile.focus && (
                  <span className="px-3 py-1 rounded-full text-sm" style={{ background: '#f4a261', color: '#fff', fontFamily: 'Lato' }}>{profile.focus}</span>
                )}
              </div>
              {/* Bio info from DB */}
              {companyDBRecord && (
                <p className="mt-2 text-base" style={{ color: '#333', fontFamily: 'Lato' }}>
                  {companyDBRecord['Description'] || companyDBRecord['description'] || companyDBRecord['Bio'] || companyDBRecord['bio'] || ''}
                </p>
              )}
            </div>
            <div className="flex gap-6 flex-shrink-0">
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: '#002D62', fontFamily: 'Lato' }}>{formatUSD(profile.totalFunding)}</div>
                <div className="text-sm" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Total Funding</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.dealCount}</div>
                <div className="text-sm" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Deals</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: '#002D62', fontFamily: 'Lato' }}>{profile.firstYear}–{profile.lastYear}</div>
                <div className="text-sm" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>Active Period</div>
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
              <h2 className="text-xl font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Overview</h2>
              
              {/* Details from Company Database */}
              {dbFields.length > 0 && (
                <div className="dash-card mb-4">
                  <h3 className="text-sm font-semibold mb-3 font-body" style={{ color: '#0c2a4b' }}>Details</h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                    {dbFields.map(([key, value]) => (
                      <div key={key} className="flex justify-between py-1.5" style={{ borderBottom: '1px solid #f0f6fb' }}>
                        <span className="text-xs font-semibold uppercase" style={{ color: '#6c6c6c', fontFamily: 'Lato' }}>{key}</span>
                        <span className="text-sm text-right" style={{ color: '#333', fontFamily: 'Lato', maxWidth: '60%' }}>{String(value)}</span>
                      </div>
                    ))}
                  </div>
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
              <h2 className="text-xl font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Funding</h2>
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
              <h2 className="text-xl font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Investors</h2>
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
              <h2 className="text-xl font-bold mb-4 font-body" style={{ color: '#0c2a4b' }}>Deal History</h2>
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
