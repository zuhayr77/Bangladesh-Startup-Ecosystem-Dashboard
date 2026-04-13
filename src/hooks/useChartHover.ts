import { useEffect } from "react";

/**
 * Adds hover effects to chart elements:
 * - All charts (bars, pie, bubbles, treemap, waffle): subtle scale + pointer cursor
 * - Bars scale as a group (stacked bars enlarge together)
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
    const BAR_SCALE = 1.02;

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
    let currentBarTargets: SVGGElement[] = [];

    const clearScale = () => {
      currentScaleTargets.forEach(t => t.removeAttribute("transform"));
      currentScaleTargets = [];
    };

    const clearBars = () => {
      currentBarTargets.forEach(t => t.removeAttribute("transform"));
      currentBarTargets = [];
    };

    const applyScale = (target: SVGGElement, scale: number) => {
      try {
        const bbox = (target as any).getBBox?.();
        if (bbox && bbox.width > 0 && bbox.height > 0) {
          const cx = bbox.x + bbox.width / 2;
          const cy = bbox.y + bbox.height / 2;
          target.setAttribute(
            "transform",
            `translate(${cx}, ${cy}) scale(${scale}) translate(${-cx}, ${-cy})`
          );
        }
      } catch {
        // getBBox can throw if element is not rendered
      }
      target.style.cursor = "pointer";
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
      if (barTarget && !currentBarTargets.includes(barTarget)) {
        clearBars();
        const group = getBarGroupAtIndex(barTarget);
        group.forEach(t => {
          applyScale(t, BAR_SCALE);
        });
        currentBarTargets = group;
        return;
      }

      // Check for scale targets (pie, bubbles, treemap)
      const scaleTarget = getScaleTarget(el);
      if (scaleTarget && !currentScaleTargets.includes(scaleTarget)) {
        clearScale();
        currentScaleTargets = [scaleTarget];
        applyScale(scaleTarget, SCALE);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const el = e.target as Element;
      const barTarget = getBarTarget(el);
      if (barTarget && currentBarTargets.includes(barTarget)) {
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
