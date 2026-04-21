import sblLogo from "@/assets/partners/sbl.png";
import anchorlessLogo from "@/assets/partners/anchorless.png";
import exitstackLogo from "@/assets/partners/exitstack.jpeg";
import lcpLogo from "@/assets/partners/lcp.png";

const LEFT_PARTNERS = [
  { name: 'Startup Bangladesh Limited', logo: sblLogo },
  { name: 'Anchorless Bangladesh', logo: anchorlessLogo },
  { name: 'ExitStack', logo: exitstackLogo },
];

export function DashboardFooter() {
  return (
    <footer
      className="mt-10 py-6 px-6 border-t"
      style={{ borderColor: '#e0e8f0', background: '#fff' }}
    >
      <div className="max-w-[1400px] mx-auto flex flex-col gap-3">
        <span
          style={{ color: '#073763', fontFamily: 'Inter', fontSize: 13, fontWeight: 700, letterSpacing: 0.4 }}
        >
          Sources & Contributors:
        </span>
        <div className="flex items-center justify-between gap-6 flex-wrap">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
            {LEFT_PARTNERS.map((p) => (
              <div key={p.name} className="flex items-center" style={{ height: 42 }}>
                <img
                  src={p.logo}
                  alt={p.name}
                  style={{ maxHeight: 42, maxWidth: 180, objectFit: 'contain' }}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center" style={{ height: 52 }}>
            <img
              src={lcpLogo}
              alt="LightCastle Partners"
              style={{ maxHeight: 52, maxWidth: 220, objectFit: 'contain' }}
            />
          </div>
        </div>
        <p style={{ color: '#073763', fontFamily: 'Inter', fontSize: 12, marginTop: 4 }}>
          Check out reports, webinars, articles, and more on the startup ecosystem in Bangladesh @ www.lightcastlepartners.com
        </p>
      </div>
    </footer>
  );
}