import sblLogo from "@/assets/partners/sbl.png";
import anchorlessLogo from "@/assets/partners/anchorless.png";
import exitstackLogo from "@/assets/partners/exitstack.jpeg";
import lcpLogo from "@/assets/partners/lcp.png";

const PARTNERS = [
  { name: 'Startup Bangladesh Limited', logo: sblLogo, href: 'https://drive.google.com/file/d/1NjaRz1LdXXC_NTnoO0NfGiG9ctZbE2q9/view?usp=sharing' },
  { name: 'Anchorless Bangladesh', logo: anchorlessLogo, href: 'https://drive.google.com/file/d/1CwGSqlIJ-wVAdiQ7hjt6ggCP11BH9P1e/view?usp=drive_link' },
  { name: 'ExitStack', logo: exitstackLogo, href: 'https://drive.google.com/file/d/1UB9rLb2iyobdZN63PT7kBprzx3DNf0ew/view?usp=drive_link' },
  { name: 'LightCastle Partners', logo: lcpLogo, href: 'https://drive.google.com/file/d/1Odq5WJZGIxNsdpw3ryaA2qmCaZyP5GA4/view?usp=drive_link' },
];

export function DashboardFooter() {
  return (
    <footer
      className="mt-10 py-6 px-6 border-t"
      style={{ borderColor: '#e0e8f0', background: '#fff' }}
    >
      <div className="max-w-[1400px] mx-auto flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <span
            style={{ color: '#073763', fontFamily: 'Inter', fontSize: 13, fontWeight: 700, letterSpacing: 0.4 }}
          >
            Sources & Contributors
          </span>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
            {PARTNERS.map((p) => (
              <a
                key={p.name}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center transition-transform hover:scale-105"
                style={{ height: 42 }}
                aria-label={p.name}
              >
                <img
                  src={p.logo}
                  alt={p.name}
                  style={{ maxHeight: 42, maxWidth: 180, objectFit: 'contain' }}
                />
              </a>
            ))}
          </div>
        </div>
        <p style={{ color: '#073763', fontFamily: 'Inter', fontSize: 12, marginTop: 4 }}>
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
