interface EmptyStateProps {
  message: string;
}

export function EmptyState(props: EmptyStateProps) {
  return (
    <div className="card">
      <p className="caption">{props.message}</p>
    </div>
  );
}

