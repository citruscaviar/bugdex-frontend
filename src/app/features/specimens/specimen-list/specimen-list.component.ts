import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { Subscription } from 'rxjs';

import { BugdexApiService } from '../../../core/services/bugdex-api.service';
import { Specimen } from '../../../shared/models/specimen.models';

@Component({
  selector: 'app-specimen-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <h1>Specimens</h1>
      <div class="actions">
        <a routerLink="/specimens/add" class="btn btn-secondary">+ Manual Add</a>
        <a routerLink="/specimens/smart-add" class="btn btn-primary">✨ Smart Add</a>
      </div>
    </div>

    <div class="search-wrapper">
      <span class="search-icon">🔍</span>
      <input
        class="search-input"
        type="text"
        placeholder="Search specimens..."
        [value]="search()"
        (input)="onSearchInput($event)"
        aria-label="Search specimens"
      />
    </div>

    @if (loading()) {
      <div class="loading-state">Loading specimens...</div>
    }

    @if (error()) {
      <div class="error-state card">
        <p>⚠️ {{ error() }}</p>
        <button class="btn btn-secondary" (click)="loadSpecimens()">Retry</button>
      </div>
    }

    @if (!loading() && !error()) {
      <p class="total-count">{{ total() }} specimen{{ total() === 1 ? '' : 's' }} in database</p>

      @if (specimens().length === 0 && search().trim()) {
        <div class="empty-state card">
          <p>No specimens found for "<strong>{{ search() }}</strong>"</p>
        </div>
      } @else if (specimens().length === 0) {
        <div class="empty-state card">
          <p>No specimens yet. Add your first one!</p>
        </div>
      }

      <div class="specimen-grid">
        @for (specimen of specimens(); track specimen.id) {
          <a
            class="specimen-card"
            [routerLink]="['/specimens', specimen.id]"
            [attr.aria-label]="'View details for ' + specimen.common_name"
          >
            <div class="card-body">
              <img
                class="category-icon-img"
                [src]="'/icons/' + specimen.category + '.svg'"
                [alt]="specimen.category"
              />
              <h3>{{ specimen.common_name }}</h3>
              @if (specimen.scientific_name) {
                <p class="scientific-name">{{ specimen.scientific_name }}</p>
              }
              <div class="card-badges">
                <span class="badge badge-{{ specimen.category }}">{{ specimen.category }}</span>
                <span class="badge badge-{{ specimen.danger_level }}">{{ specimen.danger_level }}</span>
              </div>
            </div>
            <span class="card-hint">view details →</span>
          </a>
        }
      </div>

      @if (specimens().length < total()) {
        <div class="load-more">
          <button class="btn btn-secondary" (click)="loadMore()">Load more</button>
        </div>
      }
    }
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .page-header h1 {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
    }

    .total-count {
      font-size: 0.875rem;
      color: var(--color-text-muted);
      margin-bottom: 1rem;
    }

    .specimen-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
    }

    /* ── Card ── */
    .specimen-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      text-decoration: none;
      padding: 1.5rem 1.25rem 1rem;
      height: 220px;
      border-radius: 14px;
      background:
        linear-gradient(180deg, rgba(255,255,255,0.07) 0%, transparent 35%),
        radial-gradient(circle at 50% 0%, rgba(80, 200, 120, 0.20) 0%, rgba(10, 22, 14, 0.84) 70%);
      border-top: 1px solid rgba(167, 243, 208, 0.42);
      border-right: 1px solid rgba(110, 231, 183, 0.14);
      border-bottom: 1px solid rgba(110, 231, 183, 0.10);
      border-left: 1px solid rgba(110, 231, 183, 0.14);
      box-shadow: 0 6px 28px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07);
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-top-color 0.2s ease;
    }

    .specimen-card:hover {
      transform: translateY(-4px);
      box-shadow:
        0 0 0 1px rgba(167, 243, 208, 0.5),
        0 16px 40px rgba(0,0,0,0.55),
        inset 0 1px 0 rgba(255,255,255,0.12);
      border-top-color: rgba(167, 243, 208, 0.65);
    }

    .card-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      flex: 1;
    }

    .category-icon-img {
      width: 48px;
      height: 48px;
      object-fit: contain;
      filter: drop-shadow(0 2px 6px rgba(0,0,0,0.4));
    }

    .specimen-card h3 {
      font-size: 1rem;
      font-weight: 700;
      color: var(--color-text);
      margin: 0;
    }

    .scientific-name {
      font-style: italic;
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .card-badges {
      display: flex;
      gap: 0.35rem;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 0.2rem;
    }

    .card-hint {
      font-size: 0.65rem;
      color: var(--color-text-muted);
      opacity: 0.5;
      margin-top: auto;
      padding-top: 0.5rem;
    }

    .loading-state,
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: var(--color-text-muted);
    }

    .error-state {
      text-align: center;
      padding: 2rem;
      color: var(--color-danger);
    }

    .load-more {
      text-align: center;
      margin-top: 1.5rem;
    }

    /* ── Search ── */
    .search-wrapper {
      position: relative;
      max-width: 500px;
      margin: 0 auto 1.5rem;
    }

    .search-icon {
      position: absolute;
      left: 0.9rem;
      top: 50%;
      transform: translateY(-50%);
      font-size: 0.95rem;
      pointer-events: none;
      opacity: 0.6;
    }

    .search-input {
      width: 100%;
      padding: 0.65rem 1rem 0.65rem 2.5rem;
      border-radius: 10px;
      border: 1px solid rgba(110, 231, 183, 0.22);
      background: rgba(10, 22, 14, 0.75);
      color: var(--color-text);
      font-size: 0.95rem;
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
      box-sizing: border-box;
    }

    .search-input::placeholder {
      color: var(--color-text-muted);
      opacity: 0.6;
    }

    .search-input:focus {
      border-color: rgba(74, 222, 128, 0.5);
      box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.1);
    }
  `],
})
export class SpecimenListComponent implements OnInit, OnDestroy {
  private readonly api = inject(BugdexApiService);

  readonly specimens = signal<Specimen[]>([]);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly search = signal('');

  private skip = 0;
  private readonly limit = 20;
  private readonly searchSubject = new Subject<string>();
  private readonly searchSub: Subscription;

  constructor() {
    this.searchSub = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((term) => {
        this.skip = 0;
        this.loading.set(true);
        this.error.set(null);
        return this.api.listSpecimens(0, this.limit, term);
      })
    ).subscribe({
      next: (res) => {
        this.specimens.set(res.items);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  ngOnInit(): void {
    this.loadSpecimens();
  }

  ngOnDestroy(): void {
    this.searchSub.unsubscribe();
  }

  onSearchInput(event: Event): void {
    const term = (event.target as HTMLInputElement).value;
    this.search.set(term);
    this.searchSubject.next(term);
  }

  loadSpecimens(): void {
    this.loading.set(true);
    this.error.set(null);
    this.skip = 0;

    this.api.listSpecimens(this.skip, this.limit, this.search()).subscribe({
      next: (res) => {
        this.specimens.set(res.items);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  loadMore(): void {
    this.skip += this.limit;
    this.api.listSpecimens(this.skip, this.limit, this.search()).subscribe({
      next: (res) => {
        this.specimens.update((current) => [...current, ...res.items]);
        this.total.set(res.total);
      },
      error: (err) => {
        this.error.set(err.message);
      },
    });
  }
}
