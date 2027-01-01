import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { LastGroupService } from './last-group.service';
import { GroupPage } from './pages/group-page';
import { GroupsPage } from './pages/groups-page';

/** Opens the last used group when the app starts. Later visits to "/" show the group selection. */
const openLastGroupOnStart: CanActivateFn = () => {
  const router = inject(Router);
  const groupId = inject(LastGroupService).get();
  return router.navigated || !groupId ? true : router.createUrlTree(['/group', groupId]);
};

export const routes: Routes = [
  { path: '', component: GroupsPage, canActivate: [openLastGroupOnStart], title: 'SloBuddy' },
  { path: 'group/:id', component: GroupPage, title: 'Lektionen – SloBuddy' },
  {
    path: 'lesson/:id',
    loadComponent: () => import('./pages/lesson-page').then((module) => module.LessonPage),
    title: 'Lektion – SloBuddy',
  },
  { path: '**', redirectTo: '' },
];
