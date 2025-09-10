import Alpine from 'alpinejs';
import './style.css';

// Define component types
interface NavigationData {
  isOpen: boolean;
  isScrolled: boolean;
}

interface FeatureData {
  features: Feature[];
}

interface Feature {
  icon: string;
  title: string;
  description: string;
}

// Initialize Alpine.js with TypeScript
declare global {
  interface Window {
    Alpine: typeof Alpine;
  }
}

// Navigation component
Alpine.data('navigation', (): NavigationData => ({
  isOpen: false,
  isScrolled: false,
  
  init() {
    window.addEventListener('scroll', () => {
      this.isScrolled = window.scrollY > 20;
    });
  }
} as any));

// Features component with data
Alpine.data('features', (): FeatureData => ({
  features: [
    {
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
      </svg>`,
      title: 'Authentication Ready',
      description: 'JWT authentication with secure password hashing'
    },
    {
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"></path>
      </svg>`,
      title: 'MongoDB + Mongoose',
      description: 'Flexible NoSQL database with powerful ODM'
    },
    {
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
      </svg>`,
      title: 'GraphQL API',
      description: 'Type-safe API with Apollo Server'
    }
  ]
}));

// Smooth scroll for anchor links
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e: Event) {
    e.preventDefault();
    const href = this.getAttribute('href');
    if (href) {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  });
});

// Animation on scroll with TypeScript
class ScrollAnimator {
  private observer: IntersectionObserver;
  
  constructor() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in');
            this.observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
  }
  
  observe(selector: string): void {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => this.observer.observe(el));
  }
}

// Initialize scroll animations
document.addEventListener('DOMContentLoaded', () => {
  const animator = new ScrollAnimator();
  animator.observe('.feature-card');
  animator.observe('section');
});

// Start Alpine
window.Alpine = Alpine;
Alpine.start();