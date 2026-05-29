import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <div class="container header-inner">
        <a routerLink="/" class="logo">🐛 BugDex</a>
        <nav class="nav-links">
          <a routerLink="/specimens" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            Specimens
          </a>
          <a routerLink="/specimens/add" routerLinkActive="active">
            Add
          </a>
          <a routerLink="/specimens/smart-add" routerLinkActive="active">
            Smart Add ✨
          </a>
          <a routerLink="/query" routerLinkActive="active">
            Ask BugDex
          </a>
        </nav>
      </div>
    </header>

    <main class="container main-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .app-header {
      background: white;
      border-bottom: 1px solid var(--color-border);
      padding: 0.75rem 0;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: var(--shadow-sm);
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .logo {
      font-size: 1.25rem;
      font-weight: 700;
      text-decoration: none;
      color: var(--color-text);
    }

    .nav-links {
      display: flex;
      gap: 1.5rem;
    }

    .nav-links a {
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text-muted);
      padding: 0.25rem 0;
      border-bottom: 2px solid transparent;
      transition: color 0.2s, border-color 0.2s;
    }

    .nav-links a:hover {
      color: var(--color-text);
    }

    .nav-links a.active {
      color: var(--color-primary);
      border-bottom-color: var(--color-primary);
    }

    .main-content {
      padding-top: 2rem;
      padding-bottom: 3rem;
    }
  `],
})
export class AppComponent {}

