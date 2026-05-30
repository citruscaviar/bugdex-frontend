import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { BugdexApiService } from '../../../core/services/bugdex-api.service';
import { Category, DangerLevel } from '../../../shared/models/specimen.models';

@Component({
  selector: 'app-specimen-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-header">
      <h1>Add Specimen</h1>
      <p class="subtitle">Manually provide all the details for a new specimen record.</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="card add-form">
      <!-- Common Name -->
      <div class="form-group">
        <label for="common_name">Common Name *</label>
        <input id="common_name" formControlName="common_name" class="form-control"
               placeholder="e.g. Honeybee" />
        @if (form.controls.common_name.touched && form.controls.common_name.errors) {
          <span class="error-text">Common name is required</span>
        }
      </div>

      <!-- Scientific Name -->
      <div class="form-group">
        <label for="scientific_name">Scientific Name</label>
        <input id="scientific_name" formControlName="scientific_name" class="form-control"
               placeholder="e.g. Apis mellifera" />
      </div>

      <!-- Category -->
      <div class="form-group">
        <label for="category">Category</label>
        <select id="category" formControlName="category" class="form-control">
          @for (cat of categories; track cat) {
            <option [value]="cat">{{ cat }}</option>
          }
        </select>
      </div>

      <!-- Description -->
      <div class="form-group">
        <label for="description">Description *</label>
        <textarea id="description" formControlName="description" class="form-control"
                  placeholder="A brief description of the specimen..." rows="3"></textarea>
        @if (form.controls.description.touched && form.controls.description.errors) {
          <span class="error-text">Description is required</span>
        }
      </div>

      <!-- Habitat -->
      <div class="form-group">
        <label for="habitat">Habitat</label>
        <input id="habitat" formControlName="habitat" class="form-control"
               placeholder="e.g. Meadows, gardens, forests" />
      </div>

      <!-- Diet -->
      <div class="form-group">
        <label for="diet">Diet</label>
        <input id="diet" formControlName="diet" class="form-control"
               placeholder="e.g. Nectar, pollen" />
      </div>

      <!-- Region -->
      <div class="form-group">
        <label for="region">Region</label>
        <input id="region" formControlName="region" class="form-control"
               placeholder="e.g. Worldwide" />
      </div>

      <!-- Danger Level -->
      <div class="form-group">
        <label for="danger_level">Danger Level</label>
        <select id="danger_level" formControlName="danger_level" class="form-control">
          @for (level of dangerLevels; track level) {
            <option [value]="level">{{ level }}</option>
          }
        </select>
      </div>

      <!-- Submit -->
      @if (errorMessage()) {
        <div class="error-banner">⚠️ {{ errorMessage() }}</div>
      }

      @if (successMessage()) {
        <div class="success-banner">✅ {{ successMessage() }}</div>
      }

      <div class="form-actions">
        <button type="submit" class="btn btn-primary" [disabled]="submitting() || form.invalid">
          {{ submitting() ? 'Saving...' : 'Save Specimen' }}
        </button>
        <button type="button" class="btn btn-secondary" (click)="onReset()">Reset</button>
      </div>
    </form>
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

    .add-form {
      max-width: 600px;
    }

    .form-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1rem;
    }

    .error-banner {
      background: #fee2e2;
      color: #991b1b;
      padding: 0.75rem 1rem;
      border-radius: var(--radius);
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }

    .success-banner {
      background: #d1fae5;
      color: #065f46;
      padding: 0.75rem 1rem;
      border-radius: var(--radius);
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
  `],
})
export class SpecimenAddComponent {
  private readonly api = inject(BugdexApiService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly categories: Category[] = ['insect', 'arachnid', 'myriapod'];
  readonly dangerLevels: DangerLevel[] = ['harmless', 'mildly-dangerous', 'dangerous', 'unknown'];

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    common_name: ['', [Validators.required, Validators.minLength(1)]],
    scientific_name: [''],
    category: ['insect' as Category],
    description: ['', [Validators.required, Validators.minLength(1)]],
    habitat: [''],
    diet: [''],
    region: [''],
    danger_level: ['unknown' as DangerLevel],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const value = this.form.getRawValue();

    this.api.createSpecimen(value).subscribe({
      next: (specimen) => {
        this.submitting.set(false);
        this.successMessage.set(
          `"${specimen.common_name}" added successfully!`
        );
        this.form.reset({ category: 'insect', danger_level: 'unknown' });
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err.message);
      },
    });
  }

  onReset(): void {
    this.form.reset({ category: 'insect', danger_level: 'unknown' });
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }
}

