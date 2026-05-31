import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Specimen,
  SpecimenList,
  SpecimenCreate,
  SmartAddRequest,
  QueryRequest,
  QueryResponse,
} from '../../shared/models/specimen.models';

/**
 * Typed HTTP client for the BugDex backend API.
 *
 * All methods return cold Observables — subscribe in the component
 * or use the async pipe in templates.
 */
@Injectable({ providedIn: 'root' })
export class BugdexApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // ── Specimens ──────────────────────────────────────────────

  /** List specimens with optional pagination and search. */
  listSpecimens(skip = 0, limit = 20, search = ''): Observable<SpecimenList> {
    let params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<SpecimenList>(`${this.base}/specimens`, { params });
  }

  /** Get a single specimen by ID. */
  getSpecimen(id: string): Observable<Specimen> {
    return this.http.get<Specimen>(`${this.base}/specimens/${id}`);
  }

  /** Create a specimen manually (all fields provided by user). */
  createSpecimen(data: SpecimenCreate): Observable<Specimen> {
    return this.http.post<Specimen>(`${this.base}/specimens`, data);
  }

  /** Smart add — just provide a name, the LLM fills in the rest. */
  smartAdd(data: SmartAddRequest): Observable<Specimen> {
    return this.http.post<Specimen>(`${this.base}/specimens/smart`, data);
  }

  // ── Query ──────────────────────────────────────────────────

  /** Ask a natural-language question about stored specimens. */
  query(data: QueryRequest): Observable<QueryResponse> {
    return this.http.post<QueryResponse>(`${this.base}/query`, data);
  }

  // ── Health ─────────────────────────────────────────────────

  /** Health check. */
  healthCheck(): Observable<{ status: string; service: string }> {
    return this.http.get<{ status: string; service: string }>('/health');
  }
}

