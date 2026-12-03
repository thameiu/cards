import { createElement, useId, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent, RefObject } from "react";

type RetroScrollAreaProps = HTMLAttributes<HTMLElement> & {
  as?: "main" | "p";
  symmetric?: boolean;
  viewportRef?: RefObject<HTMLElement>;
};

const LINE_SCROLL = 40;
const MIN_THUMB_HEIGHT = 28;

export function RetroScrollArea({
  as = "main",
  symmetric = false,
  viewportRef,
  id,
  children,
  ...viewportProps
}: RetroScrollAreaProps) {
  const generatedId = useId();
  const viewportId = id ?? generatedId;
  const localViewportRef = useRef<HTMLElement>(null);
  const scrollRef = viewportRef ?? localViewportRef;
  const trackRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef<number | null>(null);
  const [metrics, setMetrics] = useState({ max: 0, top: 0, thumbHeight: 0, travel: 0 });

  useLayoutEffect(() => {
    const viewport = scrollRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const update = () => {
      const { clientHeight, scrollHeight, scrollTop } = viewport;
      const trackHeight = track.clientHeight;
      const max = trackHeight ? Math.max(0, scrollHeight - clientHeight) : 0;
      const top = Math.max(0, Math.min(scrollTop, max));
      const proportionalHeight = scrollHeight ? trackHeight * (clientHeight / scrollHeight) : 0;
      const thumbHeight = max ? Math.min(trackHeight, Math.max(MIN_THUMB_HEIGHT, proportionalHeight)) : 0;
      const travel = trackHeight - thumbHeight;
      setMetrics((current) =>
        current.max === max && current.top === top &&
        current.thumbHeight === thumbHeight && current.travel === travel
          ? current
          : { max, top, thumbHeight, travel }
      );
    };

    const resizeObserver = new ResizeObserver(update);
    const observeSizes = () => {
      resizeObserver.disconnect();
      resizeObserver.observe(viewport);
      resizeObserver.observe(track);
      for (const child of viewport.children) resizeObserver.observe(child);
      update();
    };
    const mutationObserver = new MutationObserver(observeSizes);
    mutationObserver.observe(viewport, { childList: true });
    viewport.addEventListener("scroll", update, { passive: true });
    observeSizes();

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      viewport.removeEventListener("scroll", update);
    };
  }, [scrollRef]);

  const scrollBy = (distance: number) => scrollRef.current?.scrollBy(0, distance);
  const pageSize = () => scrollRef.current?.clientHeight ?? 0;
  const thumbTop = metrics.max ? (metrics.top / metrics.max) * metrics.travel : 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const viewport = scrollRef.current;
    if (!viewport) return;

    switch (event.key) {
      case "ArrowUp":
        scrollBy(-LINE_SCROLL);
        break;
      case "ArrowDown":
        scrollBy(LINE_SCROLL);
        break;
      case "PageUp":
        scrollBy(-pageSize());
        break;
      case "PageDown":
        scrollBy(pageSize());
        break;
      case "Home":
        viewport.scrollTop = 0;
        break;
      case "End":
        viewport.scrollTop = metrics.max;
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const moveThumb = (event: PointerEvent<HTMLDivElement>) => {
    const viewport = scrollRef.current;
    const track = trackRef.current;
    if (!viewport || !track || dragOffset.current === null || !metrics.travel) return;

    const top = event.clientY - track.getBoundingClientRect().top - dragOffset.current;
    viewport.scrollTop = (top / metrics.travel) * metrics.max;
  };

  return (
    <div className={`retro-scroll-area${symmetric ? " is-symmetric" : ""}`}>
      {createElement(as, { ...viewportProps, id: viewportId, ref: scrollRef }, children)}
      <div
        className="retro-scrollbar"
        onWheel={(event) => {
          if (event.ctrlKey || event.metaKey) return;
          const unit = event.deltaMode === 1 ? LINE_SCROLL : event.deltaMode === 2 ? pageSize() : 1;
          scrollBy(event.deltaY * unit);
        }}
      >
        <button
          type="button"
          className="retro-scrollbar-arrow"
          aria-label="Scroll up"
          tabIndex={-1}
          disabled={!metrics.max}
          onClick={() => scrollBy(-LINE_SCROLL)}
        />
        <div
          ref={trackRef}
          className="retro-scrollbar-track"
          onPointerDown={(event) => {
            if (event.button !== 0 || event.target !== event.currentTarget || !metrics.max) return;
            const trackY = event.clientY - event.currentTarget.getBoundingClientRect().top;
            scrollBy(trackY < thumbTop ? -pageSize() : pageSize());
          }}
        >
          {metrics.max > 0 && (
            <div
              className="retro-scrollbar-thumb"
              role="scrollbar"
              aria-label="Vertical scroll"
              aria-controls={viewportId}
              aria-valuenow={Math.round((metrics.top / metrics.max) * 100)}
              tabIndex={0}
              style={{ top: thumbTop, height: metrics.thumbHeight }}
              onKeyDown={handleKeyDown}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                dragOffset.current = event.clientY - event.currentTarget.getBoundingClientRect().top;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={moveThumb}
              onLostPointerCapture={() => {
                dragOffset.current = null;
              }}
            />
          )}
        </div>
        <button
          type="button"
          className="retro-scrollbar-arrow is-down"
          aria-label="Scroll down"
          tabIndex={-1}
          disabled={!metrics.max}
          onClick={() => scrollBy(LINE_SCROLL)}
        />
      </div>
    </div>
  );
}
