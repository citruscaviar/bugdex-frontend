import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'specimens',
    pathMatch: 'full',
  },
  {
    path: 'specimens',
    loadComponent: () =>
      import('./features/specimens/specimen-list/specimen-list.component').then(
        (m) => m.SpecimenListComponent
      ),
  },
  {
    path: 'specimens/add',
    loadComponent: () =>
      import('./features/specimens/specimen-add/specimen-add.component').then(
        (m) => m.SpecimenAddComponent
      ),
  },
  {
    path: 'specimens/smart-add',
    loadComponent: () =>
      import('./features/specimens/smart-add/smart-add.component').then(
        (m) => m.SmartAddComponent
      ),
  },
  {
    path: 'specimens/:id',
    loadComponent: () =>
      import('./features/specimens/specimen-detail/specimen-detail.component').then(
        (m) => m.SpecimenDetailComponent
      ),
  },
  {
    path: 'query',
    loadComponent: () =>
      import('./features/query/query-page/query-page.component').then(
        (m) => m.QueryPageComponent
      ),
  },
  {
    path: '**',
    redirectTo: 'specimens',
  },
];

