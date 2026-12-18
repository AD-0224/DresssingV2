export type AtelierIconName =
  | 'dressing'
  | 'stylist'
  | 'cabine'
  | 'agenda'
  | 'stats'
  | 'couleurs'
  | 'profil'
  | 'valise'
  | 'shopping'
  | 'soleil'
  | 'lune'
  | 'nuage'
  | 'pluie'
  | 'neige'
  | 'camera'
  | 'etiquette'
  | 'cle';

interface AtelierIconProps {
  name: AtelierIconName;
  size?: number;
  className?: string;
  label?: string;
}

export function AtelierIcon({ name, size = 18, className = '', label }: AtelierIconProps) {
  const classes = className ? `atelier-icon ${className}` : 'atelier-icon';

  return (
    <img
      src={`/icons/generated/${name}.png`}
      width={size}
      height={size}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      draggable={false}
      className={classes}
    />
  );
}

