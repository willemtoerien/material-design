import { Component } from '@angular/core';
import { MdButton, MdIcon, MdLoadingIndicator, MdProgressIndicator } from '@wtprograms/material-design';
import cdk from '../../../cdk';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  imports: [cdk, MdIcon, MdButton, NgTemplateOutlet, MdLoadingIndicator, MdProgressIndicator],
  templateUrl: 'button-page.html',
  host: {
    class: 'contents',
  },
})
export default class ButtonPage {}
