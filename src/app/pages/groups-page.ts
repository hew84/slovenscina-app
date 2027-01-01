import { Component, inject, signal } from '@angular/core';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { LessonService } from '../lesson.service';
import { LessonGroup } from '../models';

@Component({
  selector: 'app-groups-page',
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, RouterLink],
  template: `
    <h1>Was möchtest du lernen?</h1>
    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    } @else if (groups(); as groups) {
      @for (group of groups; track group.id) {
        <a class="group" [routerLink]="['/group', group.id]">
          <mat-card appearance="outlined">
            <mat-card-header>
              <mat-card-title>{{ group.title }}</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (group.description) {
                <p>{{ group.description }}</p>
              }
            </mat-card-content>
          </mat-card>
        </a>
      } @empty {
        <p>Noch keine Lektionen vorhanden.</p>
      }
    } @else {
      <p>Lade Lektionen …</p>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    h1 {
      font: var(--mat-sys-headline-medium);
      margin: 0.5rem 0 0;
    }
    .group {
      color: inherit;
      text-decoration: none;
      border-radius: var(--mat-sys-corner-medium);
    }
    .group:focus-visible {
      outline: 3px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }
    .group:hover mat-card,
    .group:active mat-card {
      background: var(--mat-sys-surface-container-high);
    }
    mat-card-content p {
      margin: 0.5rem 0 0;
    }
    .error {
      color: var(--mat-sys-error);
    }
  `,
})
export class GroupsPage {
  protected readonly groups = signal<LessonGroup[] | null>(null);
  protected readonly error = signal<string | null>(null);

  constructor() {
    inject(LessonService)
      .groups()
      .then((groups) => this.groups.set(groups))
      .catch(() => this.error.set('Die Lektionen konnten nicht geladen werden. Bist du offline und hast die App noch nie online geöffnet?'));
  }
}
