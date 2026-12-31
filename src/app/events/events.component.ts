import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { EventService } from './events.service';

@Component({
  standalone: false,
  selector: 'events',
  templateUrl: './events.component.html',
  styleUrls: ['events.component.css']
})
export class EventsComponent implements OnInit {
  @ViewChild('eventDialog') eventDialogRef!: ElementRef<HTMLDialogElement>;

  evts: any[] = [];
  selectedCategory = 'All';
  searchQuery = '';
  categories = ['All', 'Conference', 'Worship', 'Outreach', 'Baptism'];
  activeEvent: any = null;
  rsvpedTitles = new Set<string>();

  constructor(private events: EventService) {}

  ngOnInit(): void {
    this.evts = this.events.getEvents();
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
