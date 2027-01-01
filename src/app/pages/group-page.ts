import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle } from '@angular/material/card';
import { Router, RouterLink } from '@angular/router';
import { LastGroupService } from '../last-group.service';
import { LessonService } from '../lesson.service';
import { LessonGroup } from '../models';
import { ProgressService } from '../progress.service';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-group-page',
  imports: [MatButton, MatCard, MatCardHeader, MatCardTitle, MatCardSubtitle, MatCardContent, MatCardActions, RouterLink, Icon],
  template: `
    <a matButton routerLink="/" class="back"><app-icon name="back" /> Alle Gruppen</a>

    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    } @else if (group(); as group) {
      <h1>{{ group.title }}</h1>
      @for (lesson of group.lessons; track lesson.id) {
        <mat-card appearance="outlined">
          <mat-card-header>
            <mat-card-title>{{ lesson.title }}</mat-card-title>
            <mat-card-subtitle>Niveau {{ lesson.level }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            @if (lesson.description) {
              <p>{{ lesson.description }}</p>
            }
            @if (progress.get(lesson.id); as result) {
              <p class="progress">Bestes Ergebnis: {{ result.bestPercent }} % · {{ result.attempts }}× gespielt</p>
            }
          </mat-card-content>
          <mat-card-actions>
            @if (confirmingReset() === lesson.id) {
              <span class="confirm" role="alert">Wirklich zurücksetzen?</span>
              <button matButton type="button" (click)="confirmingReset.set(null)">Abbrechen</button>
              <button matButton="tonal" type="button" class="danger" (click)="reset(lesson.id)">Zurücksetzen</button>
            } @else {
              <a matButton="filled" [routerLink]="['/lesson', lesson.id]">
                {{ progress.get(lesson.id) ? 'Nochmal üben' : 'Starten' }}
              </a>
              @if (progress.get(lesson.id)) {
                <button matButton type="button" (click)="confirmingReset.set(lesson.id)">Fortschritt zurücksetzen</button>
              }
            }
          </mat-card-actions>
        </mat-card>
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
      margin: 0;
    }
    .back {
      align-self: flex-start;
    }
    mat-card-content p {
      margin: 0.5rem 0 0;
    }
    .progress {
      color: var(--mat-sys-on-surface-variant);
    }
    .confirm {
      flex-basis: 100%;
      font: var(--mat-sys-title-small);
    }
    .danger {
      // Material's own button tokens; plain background/color would be overridden.
      --mat-button-tonal-container-color: var(--mat-sys-error-container);
      --mat-button-tonal-label-text-color: var(--mat-sys-on-error-container);
      --mat-button-tonal-state-layer-color: var(--mat-sys-on-error-container);
    }
    mat-card-actions {
      padding: 0 1rem 1rem;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .error {
      color: var(--mat-sys-error);
    }
  `,
})
export class GroupPage {
  /** Bound from the route parameter. */
  readonly id = input.required<string>();

  private readonly router = inject(Router);
  private readonly lastGroup = inject(LastGroupService);
  private readonly lessonService = inject(LessonService);
  protected readonly progress = inject(ProgressService);
  protected readonly group = signal<LessonGroup | null>(null);
  protected readonly error = signal<string | null>(null);
  /** Lesson whose reset is waiting for confirmation. */
  protected readonly confirmingReset = signal<string | null>(null);

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => void this.load(id));
    });
  }

  private async load(id: string): Promise<void> {
    this.group.set(null);
    this.error.set(null);
    let groups: LessonGroup[];
    try {
      groups = await this.lessonService.groups();
    } catch {
      this.error.set('Die Lektionen konnten nicht geladen werden. Bist du offline und hast die App noch nie online geöffnet?');
      return;
    }
    if (this.id() !== id) {
      return;
    }
    const group = groups.find((item) => item.id === id);
    if (group) {
      this.lastGroup.remember(id);
      this.group.set(group);
      return;
    }
    // Unknown or removed group: fall back to the selection, and do not start here again.
    if (this.lastGroup.get() === id) {
      this.lastGroup.forget();
    }
    await this.router.navigate(['/'], { replaceUrl: true });
  }

  protected reset(lessonId: string): void {
    this.progress.reset(lessonId);
    this.confirmingReset.set(null);
  }
}
