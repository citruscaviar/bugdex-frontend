import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { BugdexApiService } from '../../../core/services/bugdex-api.service';
import { QueryResponse } from '../../../shared/models/specimen.models';

@Component({
  selector: 'app-query-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <h1>Ask BugDex 🔍</h1>
      <p class="subtitle">Ask anything about insects, arachnids, and myriapods</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="card query-form">
      <div class="form-group">
        <label for="question">Your Question</label>
        <input id="question" formControlName="question" class="form-control"
               placeholder="e.g. Which insects are dangerous? What bugs live in forests?" />
      </div>

      <button type="submit" class="btn btn-primary" [disabled]="loading() || form.invalid">
        {{ loading() ? 'Thinking...' : 'Ask' }}
      </button>
    </form>

    @if (loading()) {
      <div class="loading-state card">
        <div class="spinner"></div>
        <p>Searching specimens and generating answer...</p>
      </div>
    }

    @if (errorMessage()) {
      <div class="error-banner card">⚠️ {{ errorMessage() }}</div>
    }

    @if (response()) {
      <div class="answer-card card">
        <h2>Answer</h2>
        <p class="answer-text">{{ response()!.answer }}</p>

        @if (response()!.sources.length > 0) {
          <h3>Sources ({{ response()!.sources.length }})</h3>
          <ul class="source-list">
            @for (s of response()!.sources; track s.id) {
              <li>
                <strong>{{ s.common_name }}</strong>
                @if (s.scientific_name) {
                  <em>({{ s.scientific_name }})</em>
                }
                — <span class="badge badge-{{ s.category }}">{{ s.category }}</span>
                <span class="badge badge-{{ s.danger_level }}">{{ s.danger_level }}</span>
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
  styles: [`
    .page-header {
      margin-bottom: 1.5rem;
    }

    .page-header h1 {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .subtitle {
      font-size: 0.875rem;
      color: var(--color-text-muted);
      margin-top: 0.25rem;
    }

    .query-form {
      max-width: 600px;
      margin-bottom: 1.5rem;
    }

    .loading-state {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      max-width: 600px;
    }

    .spinner {
      width: 24px;
      height: 24px;
      border: 3px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      flex-shrink: 0;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .error-banner {
      background: #fee2e2;
      color: #991b1b;
      padding: 0.75rem 1rem;
      max-width: 600px;
    }

    .answer-card {
      max-width: 700px;
    }

    .answer-card h2 {
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }

    .answer-card h3 {
      font-size: 0.875rem;
      font-weight: 600;
      margin-top: 1.25rem;
      margin-bottom: 0.5rem;
      color: var(--color-text-muted);
    }

    .answer-text {
      font-size: 0.9rem;
      line-height: 1.7;
      white-space: pre-wrap;
    }

    .source-list {
      list-style: none;
      padding: 0;
    }

    .source-list li {
      padding: 0.5rem 0;
      border-bottom: 1px solid var(--color-border);
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .source-list li:last-child {
      border-bottom: none;
    }
  `],
})
export class QueryPageComponent {
  private readonly api = inject(BugdexApiService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly response = signal<QueryResponse | null>(null);

  readonly form = this.fb.nonNullable.group({
    question: ['', [Validators.required, Validators.minLength(1)]],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMessage.set(null);
    this.response.set(null);

    const { question } = this.form.getRawValue();

    this.api.query({ question }).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.response.set(res);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.message);
      },
    });
  }
}

