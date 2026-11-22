import {
  argbFromHex,
  CustomColor,
  customColor,
  Hct,
  hexFromArgb,
  SchemeTonalSpot,
} from '@material/material-color-utilities';
import { ColorScheme } from './color-scheme';
import { DEFAULT_SOURCE_COLOR, SUCCESS_COLOR, WARNING_COLOR } from './colors';
import { DOCUMENT, DestroyRef, effect, ElementRef, inject, Signal } from '@angular/core';
import { CUSTOM_COLORS } from './colors';
import { injectPreferedColorScheme } from './prefered-color-scheme';

type SetPaletteOptions = {
  sourceColor?: Signal<string | number | undefined> | string | number;
  scheme?: Signal<ColorScheme | undefined> | ColorScheme;
  applyToDocument?: boolean;
};

export function setPalette(options: SetPaletteOptions) {
  const defaultSourceColor = inject(DEFAULT_SOURCE_COLOR);
  const document = inject(DOCUMENT);
  const hostElement = inject(ElementRef).nativeElement;
  const preferedColorScheme = injectPreferedColorScheme();
  const successColor = inject(SUCCESS_COLOR);
  const warningColor = inject(WARNING_COLOR);
  const customColors = inject(CUSTOM_COLORS);
  const destroyRef = inject(DestroyRef);

  const apply = (sourceColor: string | number | undefined) => {
    const argb = typeof sourceColor === 'number' ? sourceColor : argbFromHex(sourceColor!);
    const hct = Hct.fromInt(argb);

    const target = options.applyToDocument ? document.documentElement : hostElement;

    let scheme: ColorScheme | undefined;
    scheme = typeof options.scheme === 'function' ? options.scheme() : options.scheme;
    scheme = scheme ?? preferedColorScheme();
    const isDark = scheme === 'dark';

    const schemeTonalSpot = new SchemeTonalSpot(hct, isDark, 0);
    const prefix = options.applyToDocument ? '--md-sys-color' : '--color';

    for (const dc of schemeTonalSpot.colors.allColors) {
      const argb = schemeTonalSpot.getArgb(dc);
      const token = dc.name.replace(/_/g, '-');
      target.style.setProperty(`${prefix}-${token}`, hexFromArgb(argb));
    }

    const hctArgb = hct.toInt();
    const additionalColors = [successColor, warningColor, ...customColors];

    for (const color of additionalColors) {
      const group = customColor(hctArgb, color);
      const colors = isDark ? group.dark : group.light;

      target.style.setProperty(`${prefix}-${color.name}`, hexFromArgb(colors.color));
      target.style.setProperty(`${prefix}-on-${color.name}`, hexFromArgb(colors.onColor));
      target.style.setProperty(
        `${prefix}-${color.name}-container`,
        hexFromArgb(colors.colorContainer),
      );
      target.style.setProperty(
        `${prefix}-on-${color.name}-container`,
        hexFromArgb(colors.onColorContainer),
      );
    }
  };

  let previousSourceColor: string | number | undefined = undefined;
  let effectRef = effect(() => {
    let sourceColor =
      typeof options.sourceColor === 'function' ? options.sourceColor() : options.sourceColor;
    sourceColor = sourceColor ?? defaultSourceColor;
    if (!previousSourceColor) {
      previousSourceColor = sourceColor;
    }
    apply(sourceColor);
  });

  destroyRef.onDestroy(() => apply(previousSourceColor ?? defaultSourceColor));

  return effectRef;
}
