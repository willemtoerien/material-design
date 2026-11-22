import { Component } from '@angular/core';
import { MdAvatar, MdLoadingIndicator, MdProgressIndicator } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdAvatar, MdLoadingIndicator, MdProgressIndicator],
  templateUrl: 'avatar-page.html',
  host: {
    class: 'contents',
  },
})
export default class AvatarPage {}
