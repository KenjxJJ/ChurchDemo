import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare var lightGallery: any;

export interface GalleryItem {
  src: string;
  title: string;
  description: string;
  featured?: boolean;
}

@Component({
  standalone: false,
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent implements AfterViewInit, OnDestroy {
  @ViewChild('photoDialog') photoDialogRef!: ElementRef<HTMLDialogElement>;
  private gsapCtx?: gsap.Context;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.gsapCtx = gsap.context(() => {
      gsap.from('.bento-card', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.bento-grid',
          start: 'top 88%',
          once: true
        }
      });
    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }

  items: GalleryItem[] = [
    {
      src: 'assets/img/gallery/img_15.jpg',
      title: 'Bible Studies',
      description: 'The engaging online sessions every Monday and Wednesday.',
      featured: true
    },
    {
      src: 'assets/img/gallery/img_16.jpg',
      title: 'Help the Needy',
      description: 'Contribute good to save and uplift the lives of the needy in Southern Sudan.'
    },
    {
      src: 'assets/img/gallery/img_17.jpg',
      title: 'The Heavenly Sound',
      description: 'The first live gospel concert in Chicago, United States (2010).'
    },
    {
      src: 'assets/img/gallery/img_18.jpg',
      title: 'The Outreach',
      description: '2019 was a great joyous year in Maasai-land, Kenya.'
    },
    {
      src: 'assets/img/gallery/img_20.jpg',
      title: 'Talent for Good',
      description: "That's sister Roselyne ministering during online worship music."
    }
  ];

  activeIndex = 0;

  openPhoto(index: number): void {
    this.activeIndex = index;
    this.photoDialogRef?.nativeElement.showModal();
  }

  closePhoto(): void {
    this.photoDialogRef?.nativeElement.close();
  }

  prevPhoto(): void {
    this.activeIndex = (this.activeIndex - 1 + this.items.length) % this.items.length;
  }

  nextPhoto(): void {
    this.activeIndex = (this.activeIndex + 1) % this.items.length;
  }

  onClick(): void {
    const el = document.getElementById('dynamic');
    if (typeof lightGallery === 'function' && el) {
      lightGallery(el, {
        dynamic: true,
        dynamicEl: this.items.map(item => ({
          src: item.src,
          thumb: item.src,
          subHtml: `<h2>${item.title}</h2><p>${item.description}</p>`
        }))
      });
    } else {
      this.openPhoto(0);
    }
  }
}
