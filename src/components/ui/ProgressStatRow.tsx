interface ProgressStatRowProps {
  label: string;
  count: number;
  pct: number;
  variant?: 'primary' | 'secondary';
}

export function ProgressStatRow(props: ProgressStatRowProps) {
  const { label, count, pct, variant = 'primary' } = props;
  const fillClass =
    variant === 'secondary' ? 'progress-bar-fill progress-bar-fill--secondary' : 'progress-bar-fill';

  return (
    <div className="stack-xs">
      <div className="row-between">
        <span className="list-row-title">{label}</span>
        <span className="caption">
          {count} pièces ({pct}%)
        </span>
      </div>
      <div className="progress-bar-track">
        <div className={fillClass} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

