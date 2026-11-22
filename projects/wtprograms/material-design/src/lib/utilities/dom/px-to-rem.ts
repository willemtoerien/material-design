import { isPlatformServer } from '@angular/common';

export function pxToRem(px: number, platformId: Object): number {
  if (isPlatformServer(platformId)) return px / 16;
  const fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return px / fontSize;
}
