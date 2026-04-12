import { useEffect } from "react";

/**
 * Adds hover scale + pointer cursor to all Recharts interactive elements
 * via event delegation on the document. Works reliably with SVG.
 */
export function useChartHover() {
  useEffect(() => {
    const SELECTORS = [
      ".recharts-bar-rectangle",
      ".recharts-pie-sector",
      ".recharts-symbols",
      ".recharts-dot",
      ".chart-hover-target",
    ];

    const getTarget = (el: Element): SVGGElement | null => {
      for (const sel of SELECTORS) {
        const match = el.closest(sel);
        if (match) return match as SVGGElement;
      }
      return null;
    };

    let currentTarget: SVGGElement | null = null;

    const handleMouseOver = (e: MouseEvent) => {
      const target = getTarget(e.target as Element);
      if (!target || target === currentTarget) return;

      // Reset previous
      if (currentTarget) {
        currentTarget.removeAttribute("transform");
      }

      currentTarget = target;

      try {
        const bbox = (target as any).getBBox?.();
        if (bbox && bbox.width > 0 && bbox.height > 0) {
          const cx = bbox.x + bbox.width / 2;
          const cy = bbox.y + bbox.height / 2;
          target.setAttribute(
            "transform",
            `translate(${cx}, ${cy}) scale(1.15) translate(${-cx}, ${-cy})`
          );
        }
      } catch {
        // getBBox can throw if element is not rendered
      }
      target.style.cursor = "pointer";
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = getTarget(e.target as Element);
      if (target) {
        target.removeAttribute("transform");
        if (target === currentTarget) currentTarget = null;
      }
    };

    document.addEventListener("mouseover", handleMouseOver, true);
    document.addEventListener("mouseout", handleMouseOut, true);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver, true);
      document.removeEventListener("mouseout", handleMouseOut, true);
    };
  }, []);
}
