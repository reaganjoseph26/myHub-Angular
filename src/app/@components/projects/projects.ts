import { Component, inject, signal } from '@angular/core';
import {
  Carousel,
  CarouselSlide,
} from '../../@shared/components/carousel/carousel';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-projects',
  imports: [Carousel],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects {
  private route = inject(ActivatedRoute);
  public userProjectSlides = signal<CarouselSlide[]>([]);

  constructor() {
    console.log(this.route.snapshot.data['userData'].projects);
    this.userProjectSlides.set(this.route.snapshot.data['userData'].projects);
  }
}
