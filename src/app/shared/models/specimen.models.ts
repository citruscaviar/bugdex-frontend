/** Matches the backend DangerLevel enum */
export type DangerLevel = 'harmless' | 'mildly-dangerous' | 'dangerous' | 'unknown';

/** Matches the backend Category enum */
export type Category = 'insect' | 'arachnid' | 'myriapod';

/** Response body for a specimen — mirrors SpecimenResponse from the API */
export interface Specimen {
  id: string;
  common_name: string;
  scientific_name: string | null;
  category: Category;
  description: string;
  habitat: string | null;
  diet: string | null;
  region: string | null;
  danger_level: DangerLevel;
  source: string | null;
  created_at: string;
  updated_at: string;
}

/** Paginated list response */
export interface SpecimenList {
  items: Specimen[];
  total: number;
}

/** Request body for manual specimen creation */
export interface SpecimenCreate {
  common_name: string;
  scientific_name?: string;
  category?: Category;
  description: string;
  habitat?: string;
  diet?: string;
  region?: string;
  danger_level?: DangerLevel;
  source?: string;
}

/** Request body for smart add */
export interface SmartAddRequest {
  common_name: string;
}

/** Request body for querying specimens */
export interface QueryRequest {
  question: string;
}

/** Response body from the query endpoint */
export interface QueryResponse {
  question: string;
  answer: string;
  sources: Specimen[];
}

