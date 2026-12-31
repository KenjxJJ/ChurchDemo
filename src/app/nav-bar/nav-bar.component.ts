import { Component } from '@angular/core';

@Component({
     standalone: false,
     selector: 'nav-bar',
     templateUrl : './nav-bar.component.html',
     styleUrls: ['./nav-bar.component.css']
})

export class NavBarComponent {
      public isMenuCollapsed = true;
}
