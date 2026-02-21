import { Injectable } from '@angular/core';
import { delay, map, Observable, of, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  // Mock list of taken usernames
  private takenUsernames = ['admin', 'user', 'guest', 'superuser', 'angular'];

  /**
   * Simulates a backend request to check if a username is available.
   * @param username The username to check.
   * @returns An Observable that emits true if available, false if taken.
   */
  checkUsernameAvailability(username: string): Observable<boolean> {
    // Basic validation to avoid unnecessary "network" calls
    if (!username || username.trim().length === 0) {
      return of(true);
    }

    const normalizedUsername = username.toLowerCase().trim();

    // Simulate network delay (1000ms)
    // Randomly simulate a network error (10% chance)
    const shouldError = Math.random() < 0.1;

    if (shouldError) {
      return of(null).pipe(
        delay(1000),
        map(() => {
          throw new Error('Simulated network timeout or server error');
        }),
      );
    }

    const isAvailable = !this.takenUsernames.includes(normalizedUsername);

    return of(isAvailable).pipe(delay(1000));
  }
}
