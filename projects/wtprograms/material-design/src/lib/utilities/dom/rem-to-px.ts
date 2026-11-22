import { isPlatformServer } from '@angular/common';

export function remToPx(rem: number, platformId: Object): number {
  if (isPlatformServer(platformId)) return rem * 16;
  const fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return rem * fontSize;
}
