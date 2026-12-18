export type UiGlyphName =
  | 'close'
  | 'chevron-down'
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-external'
  | 'check'
  | 'plus'
  | 'trash'
  | 'edit'
  | 'search'
  | 'shuffle'
  | 'send'
  | 'upload'
  | 'refresh'
  | 'eye'
  | 'eye-off'
  | 'pin'
  | 'heart'
  | 'heart-filled';

interface UiGlyphProps {
  name: UiGlyphName;
  size?: number;
  className?: string;
}

export function UiGlyph({ name, size = 14, className = '' }: UiGlyphProps) {
  const classes = className ? `ui-glyph ${className}` : 'ui-glyph';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={classes}
    >
      {renderGlyphPaths(name)}
    </svg>
  );
}

function renderGlyphPaths(name: UiGlyphName) {
  switch (name) {
    case 'close':
      return (
        <>
          <path d="M5 5l10 10" />
          <path d="M15 5L5 15" />
        </>
      );
    case 'chevron-down':
      return <path d="M5 7.5l5 5 5-5" />;
    case 'arrow-left':
      return (
        <>
          <path d="M15 10H5" />
          <path d="M9.5 5.5L5 10l4.5 4.5" />
        </>
      );
    case 'arrow-right':
      return (
        <>
          <path d="M5 10h10" />
          <path d="M10.5 5.5L15 10l-4.5 4.5" />
        </>
      );
    case 'arrow-external':
      return (
        <>
          <path d="M6 14L14.5 5.5" />
          <path d="M8 5.5h6.5V12" />
        </>
      );
    case 'check':
      return <path d="M4.5 10.5l3.5 3.5 7.5-8" />;
    case 'plus':
      return (
        <>
          <path d="M10 4.5v11" />
          <path d="M4.5 10h11" />
        </>
      );
    case 'trash':
      return (
        <>
          <path d="M4 6h12" />
          <path d="M7.5 6V4h5v2" />
          <path d="M6 6l.8 10h6.4L14 6" />
        </>
      );
    case 'edit':
      return (
        <>
          <path d="M12.5 4.5l3 3-8.5 8.5H4v-3l8.5-8.5z" />
        </>
      );
    case 'search':
      return (
        <>
          <circle cx="9" cy="9" r="5" />
          <path d="M13 13l3.5 3.5" />
        </>
      );
    case 'shuffle':
      return (
        <>
          <path d="M3.5 6h3.5l6 8h3.5" />
          <path d="M14 11.5L16.5 14 14 16.5" />
          <path d="M3.5 14h3.5l1.5-2" />
          <path d="M11.5 8L13 6h3.5" />
          <path d="M14 3.5L16.5 6 14 8.5" />
        </>
      );
    case 'send':
      return (
        <>
          <path d="M3.5 10l13-6-3.5 12-3.5-4.5L3.5 10z" />
          <path d="M9.5 11.5L16.5 4" />
        </>
      );
    case 'upload':
      return (
        <>
          <path d="M10 13V4.5" />
          <path d="M6.5 8L10 4.5 13.5 8" />
          <path d="M4 15.5h12" />
        </>
      );
    case 'refresh':
      return (
        <>
          <path d="M15.5 10a5.5 5.5 0 1 1-1.6-3.9" />
          <path d="M15.5 4v3.5H12" />
        </>
      );
    case 'eye':
      return (
        <>
          <path d="M2.5 10s3-5 7.5-5 7.5 5 7.5 5-3 5-7.5 5-7.5-5-7.5-5z" />
          <circle cx="10" cy="10" r="2.2" />
        </>
      );
    case 'eye-off':
      return (
        <>
          <path d="M3 3l14 14" />
          <path d="M8.5 5.3A7.8 7.8 0 0 1 10 5c4.5 0 7.5 5 7.5 5a12.5 12.5 0 0 1-2.5 3" />
          <path d="M12.2 14.6A7.3 7.3 0 0 1 10 15c-4.5 0-7.5-5-7.5-5a12.6 12.6 0 0 1 2.7-3.1" />
        </>
      );
    case 'pin':
      return (
        <>
          <path d="M10 16.5s5-4.3 5-8a5 5 0 1 0-10 0c0 3.7 5 8 5 8z" />
          <circle cx="10" cy="8.5" r="1.6" />
        </>
      );
    case 'heart':
      return (
        <path
          d="M10 16.2s-5.8-3.6-6.8-7.1C2.5 6.6 4.2 4.3 6.7 4.3c1.5 0 2.7.8 3.3 2 .6-1.2 1.8-2 3.3-2 2.5 0 4.2 2.3 3.5 4.8-1 3.5-6.8 7.1-6.8 7.1z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'heart-filled':
      return (
        <path
          d="M10 16.2s-5.8-3.6-6.8-7.1C2.5 6.6 4.2 4.3 6.7 4.3c1.5 0 2.7.8 3.3 2 .6-1.2 1.8-2 3.3-2 2.5 0 4.2 2.3 3.5 4.8-1 3.5-6.8 7.1-6.8 7.1z"
          fill="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

