import { Component, computed, input } from '@angular/core';
import appRoutes from '../../routes';
import buttonsRoutes from '../../routes/buttons';
import contentRoutes from '../../routes/content';
import progressRoutes from '../../routes/progress';
import controlsRoutes from '../../routes/controls';
import overlaysRoutes from '../../routes/overlays';
import popoversRoutes from '../../routes/popovers';
import modalsRoutes from '../../routes/modals';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-nav',
  template: `
    @for (link of links(); track $index) {
      <a
        [routerLink]="link.path"
        class="p-2 hover:bg-secondary-container/50"
        routerLinkActive="bg-secondary-container text-on-secondary-container"
        >{{ link.title }}</a
      >
    }
  `,
  host: {
    '[class]': "'inline-flex flex-col shadow-2 ' + this.bg()",
  },
})
export class AppNav {
  readonly routes = input<string>();

  readonly bg = computed(() =>
    this.routes() === undefined ? 'bg-surface-container-high z-10' : 'bg-surface-container',
  );

  readonly links = computed(() => {
    switch (this.routes()) {
      case 'buttons':
        return buttonsRoutes[0].children;
      case 'controls':
        return controlsRoutes[0].children;
      case 'content':
        return contentRoutes[0].children;
      case 'progress':
        return progressRoutes[0].children;
      case 'overlays':
        return overlaysRoutes[0].children;
      case 'popovers':
        return popoversRoutes[0].children;
      case 'modals':
        return modalsRoutes[0].children;
      default:
        return appRoutes.filter((route) => route.path !== '');
    }
  });
}
