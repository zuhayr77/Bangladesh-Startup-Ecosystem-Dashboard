import { useEffect } from "react";

/**
 * Adds hover effects to chart elements:
 * - Stacked bars: scale entire stack as one unit from bottom-center (vertical) or left-center (horizontal)
 * - Pie/donut, bubbles, treemap: scale from center
 * - All: pointer cursor on hover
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
      currentScaleTargets.forEach(t => {
        t.removeAttribute("transform");
      });
      currentScaleTargets = [];
    };

    const clearBars = () => {
      currentBarTargets.forEach(t => {
        t.removeAttribute("transform");
      });
      currentBarTargets = [];
    };

    const isHorizontalBarChart = (target: SVGGElement): boolean => {
      try {
        const bbox = (target as any).getBBox?.();
        if (bbox && bbox.width > 0 && bbox.height > 0) {
          return bbox.width > bbox.height * 1.5;
        }
      } catch {}
      return false;
    };

    const applyCenterScale = (target: SVGGElement, scale: number) => {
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
      } catch {}
      target.style.cursor = "pointer";
    };

    // Find all bars at the same x-index across all bar layers in the chart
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

    // Compute combined bounding box for a group of elements
    const getCombinedBBox = (targets: SVGGElement[]): { x: number; y: number; width: number; height: number } | null => {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const t of targets) {
        try {
          const bbox = (t as any).getBBox?.();
          if (bbox && bbox.width > 0 && bbox.height > 0) {
            minX = Math.min(minX, bbox.x);
            minY = Math.min(minY, bbox.y);
            maxX = Math.max(maxX, bbox.x + bbox.width);
            maxY = Math.max(maxY, bbox.y + bbox.height);
          }
        } catch {}
      }
      if (minX === Infinity) return null;
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    };

    const applyGroupBarScale = (targets: SVGGElement[], scale: number) => {
      const combined = getCombinedBBox(targets);
      if (!combined) return;

      const horizontal = targets.length > 0 && isHorizontalBarChart(targets[0]);
      let anchorX: number, anchorY: number;

      if (horizontal) {
        anchorX = combined.x;
        anchorY = combined.y + combined.height / 2;
      } else {
        anchorX = combined.x + combined.width / 2;
        anchorY = combined.y + combined.height; // bottom-center
      }

      // Apply same transform to all bars in the group so they scale as one unit
      targets.forEach(t => {
        t.setAttribute(
          "transform",
          `translate(${anchorX}, ${anchorY}) scale(${scale}) translate(${-anchorX}, ${-anchorY})`
        );
        t.style.cursor = "pointer";
      });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const el = e.target as Element;

      // Skip if inside company-investor section
      if (el.closest('.company-investor-section')) return;

      // Check for bar first
      const barTarget = getBarTarget(el);
      if (barTarget && !currentBarTargets.includes(barTarget)) {
        clearBars();
        const group = getBarGroupAtIndex(barTarget);
        applyGroupBarScale(group, BAR_SCALE);
        currentBarTargets = group;
        return;
      }

      // Check for scale targets (pie, bubbles, treemap)
      const scaleTarget = getScaleTarget(el);
      if (scaleTarget && !currentScaleTargets.includes(scaleTarget)) {
        clearScale();
        currentScaleTargets = [scaleTarget];
        applyCenterScale(scaleTarget, SCALE);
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

    // Remove any outline/stroke on bar paths during hover via CSS
    const style = document.createElement('style');
    style.id = 'chart-hover-style';
    style.textContent = `
      .recharts-bar-rectangle path,
      .recharts-bar-rectangle rect {
        stroke: none !important;
        stroke-width: 0 !important;
        outline: none !important;
        shape-rendering: geometricPrecision;
        vector-effect: non-scaling-stroke;
      }
      .recharts-bar-rectangle {
        transform-origin: center center;
        will-change: transform;
      }
    `;
    if (!document.getElementById('chart-hover-style')) {
      document.head.appendChild(style);
    }

    document.addEventListener("mouseover", handleMouseOver, true);
    document.addEventListener("mouseout", handleMouseOut, true);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver, true);
      document.removeEventListener("mouseout", handleMouseOut, true);
      const s = document.getElementById('chart-hover-style');
      if (s) s.remove();
    };
  }, []);
}
