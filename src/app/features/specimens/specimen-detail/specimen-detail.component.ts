import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { switchMap, catchError, of } from 'rxjs';

import { BugdexApiService } from '../../../core/services/bugdex-api.service';
import { Specimen } from '../../../shared/models/specimen.models';

interface WikiSummary {
  thumbnail?: { source: string };
  originalimage?: { source: string };
}

@Component({
  selector: 'app-specimen-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="detail-page">

      <a routerLink="/specimens" class="back-link">← Back to Specimens</a>

      @if (loading()) {
        <div class="loading-state">Loading specimen...</div>
      }

      @if (error()) {
        <div class="error-state card">
          <p>⚠️ {{ error() }}</p>
          <a routerLink="/specimens" class="btn btn-secondary">Go back</a>
        </div>
      }

      @if (specimen(); as s) {
        <!-- Hero -->
        <div class="hero" [style.--accent]="categoryColor(s.category)">

          <div class="hero-image-wrap">
            @if (imageLoading()) {
              <div class="image-placeholder">
                <img class="category-icon-img" [src]="'/icons/' + s.category + '.svg'" [alt]="s.category" />
                <span class="image-hint">Loading image…</span>
              </div>
            }
            @if (!imageLoading() && imageUrl()) {
              <img class="hero-image" [src]="imageUrl()!" [alt]="s.common_name" />
            }
            @if (!imageLoading() && !imageUrl()) {
              <div class="image-placeholder">
                <img class="category-icon-img" [src]="'/icons/' + s.category + '.svg'" [alt]="s.category" />
                <span class="image-hint">No image found</span>
              </div>
            }
          </div>

          <div class="hero-info">
            <div class="hero-badges">
              <span class="badge badge-{{ s.category }}">{{ s.category }}</span>
              <span class="badge badge-{{ s.danger_level }}">{{ s.danger_level }}</span>
            </div>
            <h1 class="common-name">{{ s.common_name }}</h1>
            @if (s.scientific_name) {
              <p class="scientific-name">{{ s.scientific_name }}</p>
            }
            <p class="description">{{ s.description }}</p>
          </div>
        </div>

        <!-- Stats grid -->
        <div class="stats-grid">
          @if (s.habitat) {
            <div class="stat-card">
              <span class="stat-icon">🏠</span>
              <span class="stat-label">Habitat</span>
              <span class="stat-value">{{ s.habitat }}</span>
            </div>
          }
          @if (s.diet) {
            <div class="stat-card">
              <span class="stat-icon">🍽️</span>
              <span class="stat-label">Diet</span>
              <span class="stat-value">{{ s.diet }}</span>
            </div>
          }
          @if (s.region) {
            <div class="stat-card">
              <span class="stat-icon">🗺️</span>
              <span class="stat-label">Region</span>
              <span class="stat-value">{{ s.region }}</span>
            </div>
          }
        </div>

        <!-- Footer meta -->
        <div class="meta-footer">
          @if (s.source) {
            <span class="meta-item">Source: {{ s.source }}</span>
          }
          <span class="meta-item">Added: {{ s.created_at | date:'mediumDate' }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-page {
      max-width: 860px;
      margin: 0 auto;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.85rem;
      color: var(--color-text-muted);
      text-decoration: none;
      margin-bottom: 1.5rem;
      transition: color 0.2s;
    }

    .back-link:hover {
      color: var(--color-primary);
    }

    /* ── Hero ── */
    .hero {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 2rem;
      background:
        linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 30%),
        linear-gradient(135deg, rgba(var(--accent-rgb, 74,222,128), 0.10) 0%, rgba(10,22,14,0.88) 100%);
      border-top: 1px solid rgba(167, 243, 208, 0.4);
      border-right: 1px solid rgba(110, 231, 183, 0.15);
      border-bottom: 1px solid rgba(110, 231, 183, 0.12);
      border-left: 1px solid rgba(110, 231, 183, 0.15);
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07);
      margin-bottom: 1.25rem;
    }

    /* ── Image ── */
    .hero-image-wrap {
      border-radius: 12px;
      overflow: hidden;
      aspect-ratio: 1 / 1;
      background: rgba(10, 22, 14, 0.6);
      border: 1px solid rgba(110, 231, 183, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .hero-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .image-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 1.5rem;
    }

    .category-icon-img {
      width: 80px;
      height: 80px;
      object-fit: contain;
      opacity: 0.7;
    }

    .image-hint {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    /* ── Hero info ── */
    .hero-info {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .hero-badges {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .common-name {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.15;
      color: var(--color-text);
      margin: 0;
    }

    .scientific-name {
      font-style: italic;
      font-size: 1rem;
      color: var(--color-text-muted);
      margin: 0;
    }

    .description {
      font-size: 0.9rem;
      color: var(--color-text);
      line-height: 1.7;
      margin-top: 0.5rem;
    }

    /* ── Stats grid ── */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .stat-card {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 1rem 1.25rem;
      background:
        linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 30%),
        rgba(10, 22, 14, 0.7);
      border-top: 1px solid rgba(167, 243, 208, 0.3);
      border-right: 1px solid rgba(110, 231, 183, 0.1);
      border-bottom: 1px solid rgba(110, 231, 183, 0.08);
      border-left: 1px solid rgba(110, 231, 183, 0.1);
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.35);
    }

    .stat-icon {
      font-size: 1.2rem;
    }

    .stat-label {
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-muted);
    }

    .stat-value {
      font-size: 0.875rem;
      color: var(--color-text);
      line-height: 1.5;
    }

    /* ── Footer ── */
    .meta-footer {
      display: flex;
      gap: 1.5rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--color-border);
    }

    .meta-item {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    /* ── States ── */
    .loading-state {
      text-align: center;
      padding: 4rem;
      color: var(--color-text-muted);
    }

    .error-state {
      text-align: center;
      padding: 2rem;
      color: var(--color-danger);
    }

    /* ── Responsive ── */
    @media (max-width: 640px) {
      .hero {
        grid-template-columns: 1fr;
      }
      .hero-image-wrap {
        aspect-ratio: 16 / 9;
      }
      .common-name {
        font-size: 1.5rem;
      }
    }
  `],
})
export class SpecimenDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(BugdexApiService);
  private readonly http = inject(HttpClient);

  readonly specimen = signal<Specimen | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly imageUrl = signal<string | null>(null);
  readonly imageLoading = signal(false);

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap((params) => {
        const id = params.get('id')!;
        return this.api.getSpecimen(id);
      })
    ).subscribe({
      next: (specimen) => {
        this.specimen.set(specimen);
        this.loading.set(false);
        if (specimen.scientific_name) {
          this.fetchWikipediaImage(specimen.scientific_name);
        }
      },
      error: (err) => {
        this.error.set(err.message ?? 'Specimen not found');
        this.loading.set(false);
      },
    });
  }

  private fetchWikipediaImage(scientificName: string): void {
    this.imageLoading.set(true);
    const title = encodeURIComponent(scientificName.trim());
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`;

    this.http.get<WikiSummary>(url).pipe(
      catchError(() => of(null))
    ).subscribe((wiki) => {
      const src = wiki?.originalimage?.source ?? wiki?.thumbnail?.source ?? null;
      this.imageUrl.set(src);
      this.imageLoading.set(false);
    });
  }

  categoryColor(category: string): string {
    const colors: Record<string, string> = {
      insect:   '#4ade80',
      arachnid: '#fbbf24',
      myriapod: '#c084fc',
    };
    return colors[category] ?? '#4ade80';
  }
}

