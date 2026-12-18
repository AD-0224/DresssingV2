import { ReactNode } from 'react';

interface PageHeaderProps {
  kicker?: string;
  title: string;
  actions?: ReactNode;
}

export function PageHeader(props: PageHeaderProps) {
  const { kicker, title, actions } = props;

  return (
    <header className="page-header">
      <div>
        {kicker && <p className="caption page-kicker">{kicker}</p>}
        <h1 className="h1">{title}</h1>
      </div>
      {actions && <div className="row-wrap">{actions}</div>}
    </header>
  );
}

