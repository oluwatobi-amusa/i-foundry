import { useLayoutEffect, useRef, useState } from "react";

/**
 * Dashed-outline line for the "Your move" heading. The two dotted guide lines are
 * measured from the rendered glyphs, so they sit exactly on the top of the tallest
 * letter and the bottom of the lowest one, at any font size.
 */
export function FinalOutline({ text }: { text: string }) {
  const textRef = useRef<SVGTextElement>(null);
  const [guides, setGuides] = useState<{ top: number; bottom: number } | null>(null);

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const measure = () => {
      const style = getComputedStyle(node);
      const size = parseFloat(style.fontSize);
      ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      // Match what is drawn (the heading uses `capitalize`).
      const shown =
        style.textTransform === "capitalize"
          ? text.replace(/\b\p{L}/gu, (c) => c.toUpperCase())
          : style.textTransform === "uppercase"
            ? text.toUpperCase()
            : text;
      const m = ctx.measureText(shown);
      // The text baseline is at y = 1em (= size px).
      setGuides({
        top: size - m.actualBoundingBoxAscent,
        bottom: size + m.actualBoundingBoxDescent,
      });
    };

    measure();
    void document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(node.ownerSVGElement ?? node);
    return () => observer.disconnect();
  }, [text]);

  return (
    <svg className="final-outline" aria-hidden="true" focusable="false">
      {guides && (
        <>
          <line className="final-guide" x1="0" x2="100%" y1={guides.top} y2={guides.top} />
          <line className="final-guide" x1="0" x2="100%" y1={guides.bottom} y2={guides.bottom} />
        </>
      )}
      <text ref={textRef} x="0" y="1em">
        {text}
      </text>
    </svg>
  );
}
