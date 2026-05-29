import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { BugdexApiService } from '../../../core/services/bugdex-api.service';
import { Specimen } from '../../../shared/models/specimen.models';

@Component({
  selector: 'app-smart-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <h1>Smart Add ✨</h1>
      <p class="subtitle">Just type a bug name — the AI fills in all the details.</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="card smart-form">
      <div class="form-group">
        <label for="common_name">Bug Name</label>
        <input id="common_name" formControlName="common_name" class="form-control"
               placeholder="e.g. Firefly, Tarantula, Monarch Butterfly..." />
        @if (form.controls.common_name.touched && form.controls.common_name.errors) {
          <span class="error-text">Please enter a bug name</span>
        }
      </div>

      @if (errorMessage()) {
        <div class="error-banner">⚠️ {{ errorMessage() }}</div>
      }

      <button type="submit" class="btn btn-primary" [disabled]="submitting() || form.invalid">
        {{ submitting() ? '🤖 Generating...' : '✨ Generate & Save' }}
      </button>
    </form>

    @if (submitting()) {
      <div class="generating-state card">
        <div class="spinner"></div>
        <p>Asking the AI about "{{ form.controls.common_name.value }}"...</p>
        <p class="hint">This may take a few seconds.</p>
      </div>
    }

    @if (result()) {
      <div class="result-card card">
        <h2>✅ Added: {{ result()!.common_name }}</h2>
        <table class="result-table">
          <tr><th>Scientific Name</th><td>{{ result()!.scientific_name || '—' }}</td></tr>
          <tr><th>Category</th><td><span class="badge badge-{{ result()!.category }}">{{ result()!.category }}</span></td></tr>
          <tr><th>Description</th><td>{{ result()!.description }}</td></tr>
          <tr><th>Habitat</th><td>{{ result()!.habitat || '—' }}</td></tr>
          <tr><th>Diet</th><td>{{ result()!.diet || '—' }}</td></tr>
          <tr><th>Region</th><td>{{ result()!.region || '—' }}</td></tr>
          <tr><th>Danger Level</th><td><span class="badge badge-{{ result()!.danger_level }}">{{ result()!.danger_level }}</span></td></tr>
        </table>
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

    .smart-form {
      max-width: 500px;
      margin-bottom: 1.5rem;
    }

    .error-banner {
      background: #fee2e2;
      color: #991b1b;
      padding: 0.75rem 1rem;
      border-radius: var(--radius);
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }

    .generating-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 2rem;
      text-align: center;
      max-width: 500px;
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .hint {
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .result-card {
      max-width: 600px;
    }

    .result-card h2 {
      font-size: 1.1rem;
      margin-bottom: 1rem;
    }

    .result-table {
      width: 100%;
      border-collapse: collapse;
    }

    .result-table th,
    .result-table td {
      padding: 0.5rem 0.75rem;
      text-align: left;
      font-size: 0.85rem;
      border-bottom: 1px solid var(--color-border);
    }

    .result-table th {
      width: 140px;
      font-weight: 500;
      color: var(--color-text-muted);
    }
  `],
})
export class SmartAddComponent {
  private readonly api = inject(BugdexApiService);
  private readonly fb = inject(FormBuilder);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly result = signal<Specimen | null>(null);

  readonly form = this.fb.nonNullable.group({
    common_name: ['', [Validators.required, Validators.minLength(1)]],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.result.set(null);

    const { common_name } = this.form.getRawValue();

    this.api.smartAdd({ common_name }).subscribe({
      next: (specimen) => {
        this.submitting.set(false);
        this.result.set(specimen);
        this.form.reset();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err.message);
      },
    });
  }
}

