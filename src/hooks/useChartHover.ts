import { useEffect } from "react";

/**
 * Adds hover effects to chart elements:
 * - Bar charts: color change only (no scale) + pointer cursor
 * - Pie/donut, bubbles, treemap, waffle: scale + pointer cursor
 */
export function useChartHover() {
  useEffect(() => {
    const SCALE_SELECTORS = [
      ".recharts-pie-sector",
      ".recharts-symbols",
      ".recharts-dot",
      ".chart-hover-target",
    ];

    const BAR_SELECTORS = [
      ".recharts-bar-rectangle",
    ];

    const SCALE = 1.04;

    const getScaleTarget = (el: Element): SVGGElement | null => {
      for (const sel of SCALE_SELECTORS) {
        const match = el.closest(sel);
        if (match) return match as SVGGElement;
      }
      return null;
    };

    const getBarTarget = (el: Element): SVGGElement | null => {
      for (const sel of BAR_SELECTORS) {
        const match = el.closest(sel);
        if (match) return match as SVGGElement;
      }
      return null;
    };

    let currentScaleTargets: SVGGElement[] = [];
    let currentBarTargets: { el: SVGGElement; origFill: string }[] = [];

    const clearScale = () => {
      currentScaleTargets.forEach(t => t.removeAttribute("transform"));
      currentScaleTargets = [];
    };

    const clearBars = () => {
      currentBarTargets.forEach(({ el, origFill }) => {
        const path = el.querySelector('path') || el.querySelector('rect');
        if (path) path.setAttribute('fill', origFill);
      });
      currentBarTargets = [];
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

    // Lighten a hex color for hover
    const lightenColor = (hex: string): string => {
      // Simple approach: blend with white
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const factor = 0.3;
      const nr = Math.min(255, Math.round(r + (255 - r) * factor));
      const ng = Math.min(255, Math.round(g + (255 - g) * factor));
      const nb = Math.min(255, Math.round(b + (255 - b) * factor));
      return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
    };

    const getBarGroupAtIndex = (target: SVGGElement): SVGGElement[] => {
      const barLayer = target.closest('.recharts-bar');
      if (!barLayer) return [target];
      const chartWrapper = barLayer.closest('.recharts-surface')?.parentElement;
      if (!chartWrapper) return [target];
      const allBarLayers = chartWrapper.querySelectorAll('.recharts-bar');
      if (allBarLayers.length <= 1) return [target];
      const layer = target.closest('.recharts-bar');
      if (!layer) return [target];
      const siblings = layer.querySelectorAll('.recharts-bar-rectangle');
      let barIndex = -1;
      siblings.forEach((sib, i) => { if (sib === target) barIndex = i; });
      if (barIndex === -1) return [target];
      const group: SVGGElement[] = [];
      allBarLayers.forEach(bl => {
        const rects = bl.querySelectorAll('.recharts-bar-rectangle');
        if (rects[barIndex]) group.push(rects[barIndex] as SVGGElement);
      });
      return group.length > 0 ? group : [target];
    };

    const handleMouseOver = (e: MouseEvent) => {
      const el = e.target as Element;

      // Check for bar first
      const barTarget = getBarTarget(el);
      if (barTarget && !currentBarTargets.some(b => b.el === barTarget)) {
        clearBars();
        const group = getBarGroupAtIndex(barTarget);
        group.forEach(t => {
          const path = t.querySelector('path') || t.querySelector('rect');
          if (path) {
            const origFill = path.getAttribute('fill') || '#002D62';
            currentBarTargets.push({ el: t, origFill });
            path.setAttribute('fill', lightenColor(origFill));
          }
          t.style.cursor = "pointer";
        });
        return;
      }

      // Check for scale targets (pie, bubbles, treemap)
      const scaleTarget = getScaleTarget(el);
      if (scaleTarget && !currentScaleTargets.includes(scaleTarget)) {
        clearScale();
        currentScaleTargets = [scaleTarget];
        applyScale(scaleTarget);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const el = e.target as Element;
      const barTarget = getBarTarget(el);
      if (barTarget && currentBarTargets.some(b => b.el === barTarget)) {
        clearBars();
      }
      const scaleTarget = getScaleTarget(el);
      if (scaleTarget && currentScaleTargets.includes(scaleTarget)) {
        clearScale();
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
