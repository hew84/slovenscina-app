import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { LAST_GROUP_STORAGE_KEY } from './last-group.service';
import { LessonService } from './lesson.service';
import { Lesson, LessonGroup } from './models';

const groups: LessonGroup[] = [
  { id: 'buch', title: 'Mein Buch', description: 'Kapitel', lessons: [{ id: 'lesson-01', title: 'Eins', level: 'A1' }] },
  { id: 'arbeit', title: 'Arbeit', lessons: [{ id: 'lesson-02', title: 'Zwei', level: 'A1' }] },
];

const lesson = (id: string): Lesson => ({
  id,
  title: id,
  level: 'A1',
  vocabulary: [{ id: 'v', sl: 'Hvala', de: 'Danke' }],
  exercises: [{ id: 'f', type: 'flashcard', vocabId: 'v' }],
});

describe('navigation between groups and lessons', () => {
  let harness: RouterTestingHarness;

  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  /** Opens the app at `url`, like a fresh start. */
  async function start(url = '/') {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: LessonService,
          useValue: { groups: () => Promise.resolve(groups), load: (id: string) => Promise.resolve(lesson(id)) },
        },
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await settle();
  }

  async function settle() {
    for (let i = 0; i < 5; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      await harness.fixture.whenStable();
    }
  }

  const url = () => TestBed.inject(Router).url;
  const text = () => harness.routeNativeElement?.textContent ?? '';

  async function click(label: string) {
    [...harness.routeNativeElement!.querySelectorAll<HTMLElement>('a')].find((a) => a.textContent?.includes(label))!.click();
    await settle();
  }

  it('shows the groups without lessons on the first start', async () => {
    await start();
    expect(text()).toContain('Mein Buch');
    expect(text()).toContain('Kapitel');
    expect(text()).toContain('Arbeit');
    expect(text()).not.toContain('Eins');
  });

  it('shows only the lessons of the chosen group', async () => {
    await start();
    await click('Arbeit');
    expect(url()).toBe('/group/arbeit');
    expect(text()).toContain('Zwei');
    expect(text()).not.toContain('Eins');
  });

  it('starts with the last used group and still lets you go back to the selection', async () => {
    localStorage.setItem(LAST_GROUP_STORAGE_KEY, 'arbeit');
    await start();
    expect(url()).toBe('/group/arbeit');

    await click('Alle Gruppen');
    expect(url()).toBe('/');
    expect(text()).toContain('Mein Buch');
  });

  it('remembers the group opened last', async () => {
    await start();
    await click('Mein Buch');
    await click('Alle Gruppen');
    await click('Arbeit');
    expect(localStorage.getItem(LAST_GROUP_STORAGE_KEY)).toBe('arbeit');
  });

  it('falls back to the selection when the remembered group is gone', async () => {
    localStorage.setItem(LAST_GROUP_STORAGE_KEY, 'weg');
    await start();
    expect(url()).toBe('/');
    expect(text()).toContain('Mein Buch');
    expect(localStorage.getItem(LAST_GROUP_STORAGE_KEY)).toBeNull();
  });

  it('keeps the remembered group when an unknown one is opened by address', async () => {
    localStorage.setItem(LAST_GROUP_STORAGE_KEY, 'arbeit');
    await start('/group/unbekannt');
    expect(url()).toBe('/');
    expect(localStorage.getItem(LAST_GROUP_STORAGE_KEY)).toBe('arbeit');
  });

  it('works without browser storage', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await start();
    expect(text()).toContain('Mein Buch');
    await click('Mein Buch');
    expect(text()).toContain('Eins');
  });

  it('leads from a lesson opened by direct link back to its group', async () => {
    await start('/lesson/lesson-02');
    await click('Übersicht');
    expect(url()).toBe('/group/arbeit');
  });
});
