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
      ".recharts-treemap-depth-2",
      ".recharts-symbols",
      ".recharts-dot",
    ];

    const getTarget = (el: Element): SVGGElement | null => {
      for (const sel of SELECTORS) {
        const match = el.closest(sel);
        if (match) return match as SVGGElement;
      }
      return null;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = getTarget(e.target as Element);
      if (!target) return;

      // Get the bounding box of the group to compute center
      try {
        const bbox = (target as any).getBBox?.();
        if (bbox) {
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
      if (!target) return;
      target.removeAttribute("transform");
    };

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    // Also set pointer cursor on all matching elements
    const setCursors = () => {
      SELECTORS.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          (el as SVGElement).style.cursor = "pointer";
        });
      });
    };
    setCursors();
    const interval = setInterval(setCursors, 2000);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      clearInterval(interval);
    };
  }, []);
}
