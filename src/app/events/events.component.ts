import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EventService } from './events.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  standalone: false,
  selector: 'events',
  templateUrl: './events.component.html',
  styleUrls: ['events.component.css']
})
export class EventsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('eventDialog') eventDialogRef!: ElementRef<HTMLDialogElement>;

  evts: any[] = [];
  selectedCategory = 'All';
  searchQuery = '';
  categories = ['All', 'Conference', 'Worship', 'Outreach', 'Baptism'];
  activeEvent: any = null;
  rsvpedTitles = new Set<string>();
  private gsapCtx?: gsap.Context;

  constructor(private events: EventService, private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.evts = this.events.getEvents();
  }

  ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.gsapCtx = gsap.context(() => {
      gsap.from('.event-card', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.events-grid',
          start: 'top 88%',
          once: true
        }
      });
    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }

  get filteredEvents(): any[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.evts.filter(evt => {
      const matchesCat = this.selectedCategory === 'All' || evt.Category === this.selectedCategory;
      const matchesQuery =
        !query ||
        evt.Title.toLowerCase().includes(query) ||
        evt.Location.toLowerCase().includes(query) ||
        (evt.Details?.Host || '').toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }

  openDetails(evt: any): void {
    this.activeEvent = evt;
    this.eventDialogRef?.nativeElement.showModal();
  }

  closeDetails(): void {
    this.eventDialogRef?.nativeElement.close();
  }

  toggleRsvp(evt: any): void {
    if (!evt?.Title) {
      return;
    }
    if (this.rsvpedTitles.has(evt.Title)) {
      this.rsvpedTitles.delete(evt.Title);
    } else {
      this.rsvpedTitles.add(evt.Title);
    }
  }

  isRsvped(evt: any): boolean {
    return !!evt?.Title && this.rsvpedTitles.has(evt.Title);
  }
}
