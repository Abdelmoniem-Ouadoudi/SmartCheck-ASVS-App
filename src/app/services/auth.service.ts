import { Injectable } from '@angular/core';

/**
 * Simple authentication service using sessionStorage.
 * Provides mock credentials for developer login.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  /** Predefined accounts */
  private readonly accounts = [
    { username: 'admin', password: 'admin', fullName: 'Administrator' },
    { username: 'developer', password: 'dev123', fullName: 'Developer' },
    { username: 'auditor', password: 'audit123', fullName: 'Security Auditor' }
  ];

  private readonly STORAGE_KEY = 'asvs_auth';

  /** Attempt login with provided credentials */
  login(username: string, password: string): { success: boolean; message: string } {
    const account = this.accounts.find(
      a => a.username === username && a.password === password
    );

    if (account) {
      const session = {
        loggedIn: true,
        username: account.username,
        fullName: account.fullName,
        loginTime: new Date().toISOString()
      };
      sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
      return { success: true, message: `Welcome, ${account.fullName}!` };
    }

    return { success: false, message: 'Invalid username or password' };
  }

  /** Log out and clear session */
  logout(): void {
    sessionStorage.removeItem(this.STORAGE_KEY);
  }

  /** Check if user is currently logged in */
  isLoggedIn(): boolean {
    const session = sessionStorage.getItem(this.STORAGE_KEY);
    if (!session) return false;
    try {
      return JSON.parse(session).loggedIn === true;
    } catch {
      return false;
    }
  }

  /** Get current user's display name */
  getCurrentUser(): string {
    const session = sessionStorage.getItem(this.STORAGE_KEY);
    if (!session) return '';
    try {
      return JSON.parse(session).fullName || '';
    } catch {
      return '';
    }
  }

  /** Get current username */
  getUsername(): string {
    const session = sessionStorage.getItem(this.STORAGE_KEY);
    if (!session) return '';
    try {
      return JSON.parse(session).username || '';
    } catch {
      return '';
    }
  }
}
