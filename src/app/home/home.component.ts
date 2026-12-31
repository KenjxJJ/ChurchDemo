import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

@Component({
  standalone: false,
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('dustCanvas') dustCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('editorialSection') editorialRef?: ElementRef<HTMLElement>;

  images: string[] = [
    'assets/img/img_11.jpg',
    'assets/img/img_12.jpg',
    'assets/img/img_13.jpg',
    'assets/img/img_14.jpg'
  ];

  private gsapCtx?: gsap.Context;
  private rafId = 0;
  private renderer?: THREE.WebGLRenderer;
  private geometry?: THREE.BufferGeometry;
  private material?: THREE.PointsMaterial;
  private resizeObserver?: ResizeObserver;
  private scrollProgress = 0;

  constructor(private ngZone: NgZone) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    this.initScrollAnimations();
    this.initThreeDust();
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
    this.resizeObserver?.disconnect();
    this.geometry?.dispose();
    this.material?.dispose();
    this.renderer?.dispose();
  }

  scrollToContent(): void {
    document.getElementById('welcome-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  private initScrollAnimations(): void {
    const root = this.editorialRef?.nativeElement;
    if (!root) {
      return;
    }

    this.gsapCtx = gsap.context(() => {
      // Scroll-driven text squeeze on the editorial headline
      gsap.fromTo(
        '.squeeze-heading',
        { letterSpacing: '0.08em', scale: 1.04 },
        {
          letterSpacing: '-0.02em',
          scale: 0.96,
          ease: 'none',
          scrollTrigger: {
            trigger: '.home-editorial',
            start: 'top 80%',
            end: 'bottom 35%',
            scrub: 0.6,
            onUpdate: self => {
              this.scrollProgress = self.progress;
            }
          }
        }
      );

      // Pin the intro/welcome column on desktop while story cards scroll past
      ScrollTrigger.matchMedia({
        '(min-width: 992px)': () => {
          ScrollTrigger.create({
            trigger: '.story-layout',
            start: 'top 100px',
            end: 'bottom bottom',
            pin: '.story-pin-col',
            pinSpacing: false
          });
        }
      });

      // Stagger-reveal story cards and Get Involved cards
      gsap.from('.story-card-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.story-cards-col',
          start: 'top 82%',
          once: true
        }
      });

      gsap.from('.involve-card', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.involve-grid',
          start: 'top 85%',
          once: true
        }
      });
    }, root.parentElement || root);
  }

  private initThreeDust(): void {
    const canvas = this.dustCanvasRef?.nativeElement;
    const container = this.editorialRef?.nativeElement;
    if (!canvas || !container) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      try {
        const scene = new THREE.Scene();
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || 600;

        const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'low-power'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        this.renderer = renderer;

        const count = 160;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 12;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry = geometry;

        const material = new THREE.PointsMaterial({
          color: 0xc47d4e,
          size: 0.055,
          transparent: true,
          opacity: 0.45
        });
        this.material = material;

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        this.resizeObserver = new ResizeObserver(() => {
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || 600;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
          }
        });
        this.resizeObserver.observe(container);

        const animate = () => {
          this.rafId = requestAnimationFrame(animate);
          points.rotation.y += 0.0008 + this.scrollProgress * 0.002;
          points.rotation.x = this.scrollProgress * 0.25;
          points.position.y = -this.scrollProgress * 0.6;
          renderer.render(scene, camera);
        };
        animate();
      } catch {
        // Gracefully skip 3D dust if WebGL is unavailable
      }
    });
  }
}
