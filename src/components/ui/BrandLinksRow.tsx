import { buildBrandSearchLinks } from '../../services/shopping/buildBrandSearchLinks';
import { UiGlyph } from './UiGlyph';

interface BrandLinksRowProps {
  productTitle: string;
}

export function BrandLinksRow(props: BrandLinksRowProps) {
  const links = buildBrandSearchLinks(props.productTitle);

  return (
    <div className="row-wrap">
      {links.map(function (brand) {
        return (
          <a
            key={brand.name}
            href={brand.url}
            target="_blank"
            rel="noopener noreferrer"
            className="tab-pill brand-pill-link"
          >
            {brand.name}
            <UiGlyph name="arrow-external" size={11} />
          </a>
        );
      })}
    </div>
  );
}

