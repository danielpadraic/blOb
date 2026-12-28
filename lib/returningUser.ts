const RETURNING_USER_KEY = 'blob.returningUser';

function canUseDomStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

/** Boolean only. Set after a real session exists. Never stores identity, email, or tokens. */
export function markReturningUser(): void {
  try {
    if (!canUseDomStorage()) {
      return;
    }
    localStorage.setItem(RETURNING_USER_KEY, '1');
  } catch {
    // Private mode can throw. Marketing still works without the flag.
  }
}

export function hasReturningUserFlag(): boolean {
  try {
    if (!canUseDomStorage()) {
      return false;
    }
    return localStorage.getItem(RETURNING_USER_KEY) === '1';
  } catch {
    return false;
  }
}

export function returningUserStorageKey(): string {
  return RETURNING_USER_KEY;
}
