import { Injectable } from '@angular/core';

export const LAST_GROUP_STORAGE_KEY = 'slosolec.lastGroup.v1';

/** Remembers which lesson group was opened last, so the app can start there. */
@Injectable({ providedIn: 'root' })
export class LastGroupService {
  // Storage can be missing or throw (private mode, blocked site data): the app then starts with the group selection.
  get(): string | null {
    try {
      return localStorage.getItem(LAST_GROUP_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  remember(groupId: string): void {
    try {
      localStorage.setItem(LAST_GROUP_STORAGE_KEY, groupId);
    } catch {
      // Not remembered.
    }
  }

  forget(): void {
    try {
      localStorage.removeItem(LAST_GROUP_STORAGE_KEY);
    } catch {
      // Nothing was stored.
    }
  }
}
