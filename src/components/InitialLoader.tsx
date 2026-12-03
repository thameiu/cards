import { useEffect, useMemo, useState } from "react";
import { CARD_TAGS } from "../lib/cardTags";
import { LoaderBar } from "./Loader";

type InitialLoaderProps = {
  progress: number;
};

export function InitialLoader({ progress }: InitialLoaderProps) {
  const loadingMessages = useMemo(
    () => [...CARD_TAGS.map((tag) => `loading ${tag.label} cards`), "loading infinity matrix system"],
    []
  );
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % loadingMessages.length);
    }, 2000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadingMessages]);

  return (
    <div className="initial-loader-screen">
      <div className="loader initial-loader" aria-hidden="true">
        <div className="loader-popup initial-loader-popup">
          <div className="loader-body initial-loader-body">
            <img
              className="loader-logo"
              src="/assets/bunchofcards.svg"
              alt=""
              aria-hidden="true"
              width="128"
              height="32"
            />
            <p className="loader-label initial-loader-label">
              <span className="loader-text">{loadingMessages[messageIndex]}</span>
              <span className="loader-dots">
                <span className="loader-dot">.</span>
                <span className="loader-dot">.</span>
                <span className="loader-dot">.</span>
              </span>
            </p>
            <LoaderBar progress={progress} />
          </div>
        </div>
      </div>
    </div>
  );
}
