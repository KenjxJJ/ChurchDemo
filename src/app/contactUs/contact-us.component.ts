import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

@Component({
  standalone: false,
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrls: ['./contact-us.component.css']
})
export class ContactUsComponent implements OnInit {
  topics = ['Plan a Visit', 'Partners', 'Groups', 'Membership', 'Wellwisher', 'General Inquiry'];

  model = {
    name: '',
    email: '',
    topic: 'Plan a Visit',
    message: ''
  };

  submitted = false;
  submitAttempted = false;

  constructor(private route: ActivatedRoute) {}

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
