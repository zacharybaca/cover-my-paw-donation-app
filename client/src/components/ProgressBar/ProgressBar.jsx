export default function ProgressBar({ raised = 0, target = 1 }) {
  const percentage = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;

  return (
    <div
      className="progress-bar"
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="progress-bar__fill" style={{ width: `${percentage}%` }} />
    </div>
  );
}
