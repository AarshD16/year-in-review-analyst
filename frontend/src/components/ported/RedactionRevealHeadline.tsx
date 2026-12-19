import React, { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

export type RedactionHeadlineTag = "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span";

export interface RedactionRevealHeadlineProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Headline content (plain text or inline/block elements). */
  children: React.ReactNode;
  /** Semantic element tag to render. Defaults to "h1". */
  as?: RedactionHeadlineTag;
  /** Trigger reveal when entering the viewport via ScrollTrigger. Defaults to true. */
  animateOnScroll?: boolean;
  /** ScrollTrigger start position when animateOnScroll is true. Defaults to "top 90%". */
  scrollStart?: string;
  /**
   * Optional external trigger for multi-component fusion choreography.
   * When defined, animation waits until `trigger` is true (overrides ScrollTrigger).
   */
  trigger?: boolean;
  /** Initial delay in seconds before the first line bar-wipe begins. Defaults to 0. */
  delay?: number;
  /** Stagger in seconds between consecutive lines. Defaults to 0.15. */
  stagger?: number;
  /** Duration in seconds for each half of the bar-wipe (cover + uncover). Defaults to 0.75. */
  duration?: number;
  /** GSAP easing string for the bar-wipe. Defaults to "power4.inOut". */
  ease?: string;
  /** Single redaction bar color override (CSS color or THEME.css var). */
  blockColor?: string;
  /**
   * Alternating per-line bar colors. Defaults to Olive Moss (#6B6B49) and Espresso Ink (#1C1815)
   * from docs/design/THEME.css when `blockColor` is not provided.
   */
  blockColors?: string[];
  /** Horizontal alignment of each split line's redaction wrapper. Defaults to "left". */
  lineAlign?: "left" | "center" | "right";
  /** Callback fired when the first line's redaction reveal starts. */
  onRevealStart?: () => void;
  /** Callback fired when all lines have finished revealing. */
  onRevealComplete?: () => void;
}

const DEFAULT_THEME_BAR_COLORS = [
  "var(--color-secondary, #6B6B49)",
  "var(--color-base-content, #1C1815)",
];

/**
 * RedactionRevealHeadline
 *
 * Ported from `animmaster-text-animations-15` (Lando Norris editorial block-reveal).
 * Splits headline text into responsive lines and sweeps solid horizontal redaction bars
 * across each line (`scaleX: 0 -> 1` from left, then `1 -> 0` to right) to uncover
 * condensed editorial statements.
 *
 * Adapted to `docs/design/THEME.css` (Warm Parchment #F2EAE4 canvas, Espresso Ink #1C1815 text,
 * Olive Moss #6B6B49 & Espresso Ink #1C1815 alternating bars), React Strict Mode safe,
 * and `prefers-reduced-motion` compliant.
 */
export function RedactionRevealHeadline({
  children,
  as = "h1",
  animateOnScroll = true,
  scrollStart = "top 90%",
  trigger,
  delay = 0,
  stagger = 0.15,
  duration = 0.75,
  ease = "power4.inOut",
  blockColor,
  blockColors,
  lineAlign = "left",
  onRevealStart,
  onRevealComplete,
  className = "",
  style,
  ...rest
}: RedactionRevealHeadlineProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const resolvedColors =
    blockColors && blockColors.length > 0
      ? blockColors
      : blockColor
        ? [blockColor]
        : DEFAULT_THEME_BAR_COLORS;

  const colorsKey = resolvedColors.join("|");

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      // Respect reduced motion immediately without hiding content or splitting DOM.
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        gsap.set(container, { opacity: 1, clearProps: "visibility" });
        if (trigger === undefined || trigger === true) {
          onRevealStart?.();
          onRevealComplete?.();
        }
        return;
      }

      const splitInstances: SplitText[] = [];
      const createdWrappers: HTMLElement[] = [];
      const lineElements: HTMLElement[] = [];
      const blockElements: HTMLElement[] = [];
      const createdTriggers: ScrollTrigger[] = [];

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targetElements = container.hasAttribute("data-copy-wrapper")
          ? (Array.from(container.children) as HTMLElement[])
          : [container];

        targetElements.forEach((element) => {
          const split = SplitText.create(element, {
            type: "lines",
            linesClass: "redaction-line++",
            lineThreshold: 0.1,
          });

          splitInstances.push(split);

          split.lines.forEach((rawLine, lineIdx) => {
            const line = rawLine as HTMLElement;
            const parent = line.parentNode;
            if (!parent) return;

            const wrapper = document.createElement("span");
            wrapper.className = "redaction-line-wrapper";
            wrapper.style.position = "relative";
            wrapper.style.display = "block";
            wrapper.style.width = "max-content";
            wrapper.style.maxWidth = "100%";

            if (lineAlign === "center") {
              wrapper.style.marginInline = "auto";
            } else if (lineAlign === "right") {
              wrapper.style.marginLeft = "auto";
              wrapper.style.marginRight = "0";
            } else {
              wrapper.style.marginInline = "0";
            }

            line.style.position = "relative";
            line.style.display = "block";

            parent.insertBefore(wrapper, line);
            wrapper.appendChild(line);

            const block = document.createElement("span");
            block.className = "redaction-bar-revealer";
            block.setAttribute("aria-hidden", "true");
            block.style.position = "absolute";
            block.style.top = "-1px";
            block.style.left = "-1px";
            block.style.width = "calc(100% + 2px)";
            block.style.height = "calc(100% + 2px)";
            block.style.pointerEvents = "none";
            block.style.willChange = "transform";
            block.style.zIndex = "1";
            block.style.backgroundColor =
              resolvedColors[lineIdx % resolvedColors.length];

            wrapper.appendChild(block);

            createdWrappers.push(wrapper);
            lineElements.push(line);
            blockElements.push(block);
          });
        });

        if (lineElements.length === 0) return;

        gsap.set(lineElements, { opacity: 0 });
        gsap.set(blockElements, {
          scaleX: 0,
          transformOrigin: "left center",
        });

        const master = gsap.timeline({
          paused: true,
          delay,
          onStart: () => {
            onRevealStart?.();
          },
          onComplete: () => {
            onRevealComplete?.();
          },
        });

        blockElements.forEach((block, index) => {
          const line = lineElements[index];
          const offset = index * stagger;

          const lineTl = gsap.timeline();
          lineTl
            .to(block, {
              scaleX: 1,
              duration,
              ease,
            })
            .set(line, { opacity: 1 })
            .set(block, { transformOrigin: "right center" })
            .to(block, {
              scaleX: 0,
              duration,
              ease,
            });

          master.add(lineTl, offset);
        });

        masterTimelineRef.current = master;

        if (trigger !== undefined) {
          if (trigger) {
            master.play();
          }
        } else if (animateOnScroll) {
          const st = ScrollTrigger.create({
            trigger: container,
            start: scrollStart,
            once: true,
            onEnter: () => master.play(),
          });
          createdTriggers.push(st);
        } else {
          master.play();
        }

        return () => {
          createdTriggers.forEach((st) => st.kill());
          master.kill();
          masterTimelineRef.current = null;

          // Restore original DOM structure before reverting SplitText (React Strict Mode safe)
          createdWrappers.forEach((wrapper) => {
            const parent = wrapper.parentNode;
            const line = wrapper.firstElementChild;
            if (parent && line) {
              parent.insertBefore(line, wrapper);
              wrapper.remove();
            }
          });

          splitInstances.forEach((split) => split.revert());
        };
      });

      return () => {
        mm.revert();
      };
    },
    {
      scope: containerRef,
      dependencies: [
        animateOnScroll,
        scrollStart,
        delay,
        stagger,
        duration,
        ease,
        colorsKey,
        lineAlign,
      ],
    }
  );

  // Reactively play external fusion trigger if it transitions from false -> true
  useGSAP(
    () => {
      if (trigger === true && masterTimelineRef.current) {
        masterTimelineRef.current.play();
      }
    },
    { dependencies: [trigger] }
  );

  const Tag = as as React.ElementType;

  return (
    <Tag
      ref={containerRef}
      className={className}
      style={{
        color: "var(--color-base-content, #1C1815)",
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default RedactionRevealHeadline;
