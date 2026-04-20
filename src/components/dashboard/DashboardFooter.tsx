const PARTNERS = [
  'Startup Bangladesh Limited',
  'Anchorless Bangladesh',
  'ExitStack',
];

export function DashboardFooter() {
  return (
    <footer
      className="mt-10 py-5 px-6 border-t"
      style={{ borderColor: '#e0e8f0', background: '#fff' }}
    >
      <div className="max-w-[1400px] mx-auto flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <span
              className="font-semibold"
              style={{ color: '#073763', fontFamily: 'Inter', fontSize: 13, letterSpacing: 0.3 }}
            >
              Sources & Contributors:
            </span>
            {PARTNERS.map((p) => (
              <span
                key={p}
                style={{
                  color: '#073763',
                  fontFamily: 'Inter',
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: 0.2,
                }}
              >
                {p}
              </span>
            ))}
          </div>
          <span
            style={{
              color: '#073763',
              fontFamily: 'Inter',
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 0.5,
            }}
          >
            LightCastle Partners
          </span>
        </div>
        <p style={{ color: '#073763', fontFamily: 'Inter', fontSize: 12 }}>
          Check out reports, webinars, articles, and more on the startup ecosystem in Bangladesh @{' '}
          <a
            href="https://www.lightcastlepartners.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#073763', textDecoration: 'underline', fontWeight: 600 }}
          >
            www.lightcastlepartners.com
          </a>
        </p>
      </div>
    </footer>
  );
}
