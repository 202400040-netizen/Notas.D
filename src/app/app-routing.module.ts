import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage)
  },
  {
    path: 'note-edit/:id',
    loadComponent: () => import('./pages/note-edit/note-edit.page').then(m => m.NoteEditPage)
  },
  {
    path: 'note-edit',
    loadComponent: () => import('./pages/note-edit/note-edit.page').then(m => m.NoteEditPage)
  },
  {
    path: 'note-view/:id',
    loadComponent: () => import('./pages/note-view/note-view.page').then(m => m.NoteViewPage)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }