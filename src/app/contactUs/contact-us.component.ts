import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  standalone: false,
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrls: ['./contact-us.component.css']
})
export class ContactUsComponent implements OnInit, AfterViewInit, OnDestroy {
  topics = ['Plan a Visit', 'Partners', 'Groups', 'Membership', 'Wellwisher', 'General Inquiry'];

  model = {
    name: '',
    email: '',
    topic: 'Plan a Visit',
    message: ''
  };

  submitted = false;
  submitAttempted = false;
  private gsapCtx?: gsap.Context;

  constructor(private route: ActivatedRoute, private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.gsapCtx = gsap.context(() => {
      gsap.from('.contact-info-card, .contact-form-card', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.14,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.contact-grid',
          start: 'top 88%',
          once: true
        }
      });
    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['topic']) {
        this.model.topic = params['topic'];
        if (!this.topics.includes(this.model.topic)) {
          this.topics = [this.model.topic, ...this.topics];
        }
      }
    });
  }

  onSubmit(form: NgForm): void {
    this.submitAttempted = true;
    if (form.invalid) {
      return;
    }
    this.submitted = true;
  }

  resetForm(form: NgForm): void {
    this.submitted = false;
    this.submitAttempted = false;
    form.resetForm({
      name: '',
      email: '',
      topic: 'Plan a Visit',
      message: ''
    });
  }
}
