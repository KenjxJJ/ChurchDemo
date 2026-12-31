import { Component, OnInit } from '@angular/core';
import { EventService } from './events.service';

@Component({
   standalone: false,
   selector : 'events',
   templateUrl: './events.component.html',
   styleUrls: ['events.component.css']
})

export class EventsComponent implements OnInit  {

  evts:any[];

  constructor(private events: EventService){}
  ngOnInit(){
      this.evts = this.events.getEvents();
  }

}

