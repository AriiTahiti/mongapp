import { NavItem } from '../types';
import { qs, qsa, on, toggleClass } from '../utils/dom';

export class Navigation {
  private nav: HTMLElement | null;
  private mobileMenuButton: HTMLElement | null;
  private mobileMenu: HTMLElement | null;
  private isOpen: boolean = false;
  private isScrolled: boolean = false;
  
  private navItems: NavItem[] = [
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Contact', href: '#contact' },
  ];
  
  constructor() {
    this.nav = qs<HTMLElement>('nav');
    this.mobileMenuButton = qs<HTMLElement>('#mobile-menu-button');
    this.mobileMenu = qs<HTMLElement>('#mobile-menu');
    
    this.init();
  }
  
  private init(): void {
    this.setupScrollListener();
    this.setupMobileMenu();
    this.setupSmoothScroll();
  }
  
  private setupScrollListener(): void {
    on(window, 'scroll', () => {
      const scrolled = window.scrollY > 20;
      if (scrolled !== this.isScrolled) {
        this.isScrolled = scrolled;
        this.updateNavStyle();
      }
    });
  }
  
  private updateNavStyle(): void {
    if (!this.nav) return;
    
    if (this.isScrolled) {
      this.nav.classList.add('shadow-md', 'bg-white');
      this.nav.classList.remove('bg-white/80');
    } else {
      this.nav.classList.remove('shadow-md', 'bg-white');
      this.nav.classList.add('bg-white/80');
    }
  }
  
  private setupMobileMenu(): void {
    if (!this.mobileMenuButton || !this.mobileMenu) return;
    
    on(this.mobileMenuButton, 'click', () => {
      this.isOpen = !this.isOpen;
      this.toggleMobileMenu();
    });
  }
  
  private toggleMobileMenu(): void {
    if (!this.mobileMenu) return;
    
    toggleClass(this.mobileMenu, 'hidden', !this.isOpen);
    toggleClass(this.mobileMenu, 'block', this.isOpen);
  }
  
  private setupSmoothScroll(): void {
    const anchors = qsa<HTMLAnchorElement>('a[href^="#"]');
    
    anchors.forEach(anchor => {
      on(anchor, 'click', (e: Event) => {
        e.preventDefault();
        const href = anchor.getAttribute('href');
        if (href && href !== '#') {
          const target = qs(href);
          if (target) {
            this.scrollToElement(target);
            
            // Close mobile menu if open
            if (this.isOpen) {
              this.isOpen = false;
              this.toggleMobileMenu();
            }
          }
        }
      });
    });
  }
  
  private scrollToElement(element: Element): void {
    const navHeight = this.nav?.offsetHeight || 0;
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - navHeight - 20;
    
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
  
  public getNavItems(): NavItem[] {
    return this.navItems;
  }
  
  public setNavItems(items: NavItem[]): void {
    this.navItems = items;
  }
}