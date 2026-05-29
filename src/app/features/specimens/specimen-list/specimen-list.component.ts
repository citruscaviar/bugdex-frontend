import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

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

      @if (specimens().length === 0) {
        <div class="empty-state card">
          <p>No specimens yet. Add your first one!</p>
        </div>
      }

      <div class="specimen-grid">
        @for (specimen of specimens(); track specimen.id) {
          <div class="card specimen-card">
            <div class="card-header">
              <h3>{{ specimen.common_name }}</h3>
              <span class="badge badge-{{ specimen.category }}">{{ specimen.category }}</span>
            </div>
            @if (specimen.scientific_name) {
              <p class="scientific-name">{{ specimen.scientific_name }}</p>
            }
            <p class="description">{{ specimen.description }}</p>
            <div class="card-meta">
              <span class="badge badge-{{ specimen.danger_level }}">{{ specimen.danger_level }}</span>
              @if (specimen.region) {
                <span class="meta-item">📍 {{ specimen.region }}</span>
              }
            </div>
          </div>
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
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1rem;
    }

    .specimen-card {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .card-header h3 {
      font-size: 1rem;
      font-weight: 600;
    }

    .scientific-name {
      font-style: italic;
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .description {
      font-size: 0.85rem;
      color: var(--color-text);
      line-height: 1.5;
    }

    .card-meta {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: auto;
      padding-top: 0.5rem;
      border-top: 1px solid var(--color-border);
    }

    .meta-item {
      font-size: 0.75rem;
      color: var(--color-text-muted);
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
  `],
})
export class SpecimenListComponent implements OnInit {
  private readonly api = inject(BugdexApiService);

  readonly specimens = signal<Specimen[]>([]);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private skip = 0;
  private readonly limit = 20;

  ngOnInit(): void {
    this.loadSpecimens();
  }

  loadSpecimens(): void {
    this.loading.set(true);
    this.error.set(null);
    this.skip = 0;

    this.api.listSpecimens(this.skip, this.limit).subscribe({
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
    this.api.listSpecimens(this.skip, this.limit).subscribe({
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

