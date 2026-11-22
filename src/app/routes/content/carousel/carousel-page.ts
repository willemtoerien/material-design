import { Component } from '@angular/core';
import cdk from '../../../cdk';
import { MdCarousel, MdCarouselItem, MdCarouselLabel } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdCarousel, MdCarouselItem, MdCarouselLabel],
  templateUrl: 'carousel-page.html',
  host: {
    class: 'contents',
  },
})
export default class CarouselPage {
  readonly slides = [
    { label: 'Cappadocia', gradient: 'linear-gradient(135deg, #f6d365, #fda085)' },
    { label: 'Northern lights', gradient: 'linear-gradient(135deg, #0ba360, #3cba92)' },
    { label: 'Sahara dunes', gradient: 'linear-gradient(135deg, #f77062, #fe5196)' },
    { label: 'Glacier bay', gradient: 'linear-gradient(135deg, #30cfd0, #330867)' },
    { label: 'Kyoto temples', gradient: 'linear-gradient(135deg, #a8edea, #fed6e3)' },
    { label: 'Patagonia peaks', gradient: 'linear-gradient(135deg, #5ee7df, #b490ca)' },
    { label: 'Amalfi coast', gradient: 'linear-gradient(135deg, #d299c2, #fef9d7)' },
    { label: 'Iceland falls', gradient: 'linear-gradient(135deg, #667eea, #764ba2)' },
  ];
}
