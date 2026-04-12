import { useEffect } from "react";

/**
 * Adds hover scale + pointer cursor to all Recharts interactive elements
 * via event delegation on the document. Works reliably with SVG.
 * For stacked bars, scales the entire bar group together.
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

    const SCALE = 1.04; // subtle scale to avoid distortion/bleeding

    const getTarget = (el: Element): SVGGElement | null => {
      for (const sel of SELECTORS) {
        const match = el.closest(sel);
        if (match) return match as SVGGElement;
      }
      return null;
    };

    // For stacked bars, find all rectangles in the same x-position (same bar group)
    const getStackedBarGroup = (target: SVGGElement): SVGGElement[] => {
      // Check if this is a bar rectangle inside a stacked bar chart
      const barRect = target.querySelector('path') || target.querySelector('rect');
      if (!barRect) return [target];

      const barLayer = target.closest('.recharts-bar');
      if (!barLayer) return [target];

      const chartWrapper = barLayer.closest('.recharts-surface')?.parentElement;
      if (!chartWrapper) return [target];

      // Get all bar layers in this chart
      const allBarLayers = chartWrapper.querySelectorAll('.recharts-bar');
      if (allBarLayers.length <= 1) return [target];

      // Find index of this bar rectangle within its layer
      const layer = target.closest('.recharts-bar');
      if (!layer) return [target];
      const siblings = layer.querySelectorAll('.recharts-bar-rectangle');
      let barIndex = -1;
      siblings.forEach((sib, i) => { if (sib === target) barIndex = i; });
      if (barIndex === -1) return [target];

      // Collect same-index rectangles from all layers
      const group: SVGGElement[] = [];
      allBarLayers.forEach(bl => {
        const rects = bl.querySelectorAll('.recharts-bar-rectangle');
        if (rects[barIndex]) group.push(rects[barIndex] as SVGGElement);
      });
      return group.length > 0 ? group : [target];
    };

    let currentTargets: SVGGElement[] = [];

    const clearCurrent = () => {
      currentTargets.forEach(t => t.removeAttribute("transform"));
      currentTargets = [];
    };

    const applyScale = (target: SVGGElement) => {
      try {
        const bbox = (target as any).getBBox?.();
        if (bbox && bbox.width > 0 && bbox.height > 0) {
          const cx = bbox.x + bbox.width / 2;
          const cy = bbox.y + bbox.height / 2;
          target.setAttribute(
            "transform",
            `translate(${cx}, ${cy}) scale(${SCALE}) translate(${-cx}, ${-cy})`
          );
        }
      } catch {
        // getBBox can throw if element is not rendered
      }
      target.style.cursor = "pointer";
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = getTarget(e.target as Element);
      if (!target) return;
      if (currentTargets.includes(target)) return;

      clearCurrent();

      // Check if it's a bar in a stacked chart
      const isBar = target.closest('.recharts-bar-rectangle');
      if (isBar) {
        const group = getStackedBarGroup(target);
        currentTargets = group;
        group.forEach(applyScale);
      } else {
        currentTargets = [target];
        applyScale(target);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = getTarget(e.target as Element);
      if (target && currentTargets.includes(target)) {
        clearCurrent();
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
