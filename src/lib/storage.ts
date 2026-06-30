/**
 * Safe localStorage wrapper to prevent SecurityError when running in restricted sandboxed iframes.
 * Automatically falls back to in-memory dictionary if localStorage access is denied.
 */
class SafeStorage {
  private memoryStorage: Record<string, string> = {};

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch (error) {
      console.warn(`[SafeStorage] localStorage.getItem failed for key "${key}", using memory fallback.`, error);
    }
    return this.memoryStorage[key] || null;
  }

  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (error) {
      console.warn(`[SafeStorage] localStorage.setItem failed for key "${key}", using memory fallback.`, error);
    }
    this.memoryStorage[key] = String(value);
  }

  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch (error) {
      console.warn(`[SafeStorage] localStorage.removeItem failed for key "${key}", using memory fallback.`, error);
    }
    delete this.memoryStorage[key];
  }
}

export const safeLocalStorage = new SafeStorage();
