import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { parseLesson } from './lesson-validation';
import { Lesson, LessonGroup } from './models';

const LESSON_ID = /^[a-z0-9-]+$/;

@Injectable({ providedIn: 'root' })
export class LessonService {
  private readonly http = inject(HttpClient);

  groups(): Promise<LessonGroup[]> {
    return firstValueFrom(this.http.get<LessonGroup[]>('lessons/index.json'));
  }

  async load(id: string): Promise<Lesson> {
    if (!LESSON_ID.test(id)) {
      throw new Error(`Ungültige Lektions-ID "${id}".`);
    }
    return parseLesson(await firstValueFrom(this.http.get<unknown>(`lessons/${id}.json`)));
  }
}
