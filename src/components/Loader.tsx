type LoaderProps = {
  className?: string;
  progress?: number;
};

type LoaderBarProps = {
  progress: number;
};

export function LoaderBar({ progress }: LoaderBarProps) {
  const filledCells = progress <= 0 ? 0 : Math.min(10, Math.ceil(progress * 10));

  return (
    <div className="initial-loader-bar">
      {Array.from({ length: 10 }, (_, index) => (
        <span
          key={index}
          className={`initial-loader-cell${index < filledCells ? " is-filled" : ""}`}
        />
      ))}
    </div>
  );
}

export function Loader({ className = "", progress }: LoaderProps) {
  const hasProgressBar = typeof progress === "number";

  return (
    <div className={`loader ${className}`.trim()} aria-hidden="true">
      <div className={`loader-popup${hasProgressBar ? " initial-loader-popup" : ""}`}>
        <div className={`loader-body${hasProgressBar ? " initial-loader-body" : ""}`}>
          <img
            className="loader-logo"
            src="/assets/bunchofcards.svg"
            alt=""
            aria-hidden="true"
            width="128"
            height="32"
          />
          <p className="loader-label">
            <span className="loader-text">loading</span>
            <span className="loader-dots">
              <span className="loader-dot">.</span>
              <span className="loader-dot">.</span>
              <span className="loader-dot">.</span>
            </span>
          </p>
          {hasProgressBar ? <LoaderBar progress={progress ?? 0} /> : null}
        </div>
      </div>
    </div>
  );
}
