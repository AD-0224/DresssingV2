import { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  title?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const { options, value, onChange, ariaLabel } = props;

  return (
    <div className="ds-segmented" role="tablist" aria-label={ariaLabel}>
      {options.map(function (option) {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            title={option.title}
            className={`ds-segmented-btn ${isActive ? 'active' : ''}`}
            onClick={function () {
              onChange(option.value);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

