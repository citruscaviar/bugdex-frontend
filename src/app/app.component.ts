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
      background: rgba(10, 20, 13, 0.65);
      backdrop-filter: blur(20px) saturate(1.8);
      -webkit-backdrop-filter: blur(20px) saturate(1.8);
      border-bottom: 1px solid rgba(110, 231, 183, 0.15);
      padding: 0.85rem 0;
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .logo {
      font-size: 1.2rem;
      font-weight: 700;
      text-decoration: none;
      color: var(--color-primary);
      letter-spacing: -0.01em;
      text-shadow: 0 0 18px rgba(74, 222, 128, 0.4);
    }

    .nav-links {
      display: flex;
      gap: 0.25rem;
    }

    .nav-links a {
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--color-text-muted);
      padding: 0.4rem 0.85rem;
      border-radius: 8px;
      border: 1px solid transparent;
      transition: color 0.2s, background 0.2s, border-color 0.2s;
    }

    .nav-links a:hover {
      color: var(--color-text);
      background: rgba(110, 231, 183, 0.08);
    }

    .nav-links a.active {
      color: var(--color-primary);
      background: rgba(74, 222, 128, 0.1);
      border-color: rgba(74, 222, 128, 0.2);
    }

    .main-content {
      padding-top: 2rem;
      padding-bottom: 3rem;
    }
  `],
})
export class AppComponent {}

