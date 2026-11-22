import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { setPalette } from '@wtprograms/material-design';
import cdk from './cdk';

@Component({
  imports: [cdk, RouterOutlet],
  selector: 'app-root',
  templateUrl: 'app.html',
  host: {
    class: 'inline-flex h-full',
  },
})
export class App {
  constructor() {
    setPalette({
      applyToDocument: true,
      scheme: 'light',
    });
  }
}
