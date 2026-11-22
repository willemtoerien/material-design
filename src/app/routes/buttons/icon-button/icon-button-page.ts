import { Component } from '@angular/core';
import { MdButton, MdIcon, MdIconButton, MdLoadingIndicator, MdProgressIndicator } from '@wtprograms/material-design';
import cdk from '../../../cdk';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  imports: [cdk, MdIconButton, NgTemplateOutlet, MdLoadingIndicator, MdProgressIndicator],
  templateUrl: 'icon-button-page.html',
  host: {
    class: 'contents',
  },
})
export default class IconButtonPage {}
