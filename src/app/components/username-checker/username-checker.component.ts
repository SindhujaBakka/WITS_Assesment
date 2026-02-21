import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { UserService } from '../../services/user.service';

/**
 * State of the username availability check.
 */
type CheckerState = 'idle' | 'loading' | 'available' | 'taken' | 'error';

@Component({
  selector: 'app-username-checker',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card shadow-sm border-0 rounded-3">
      <div class="card-body p-4">
        <h5 class="card-title fw-bold mb-4">User Identity Verification</h5>
        
        <div class="mb-4">
          <label for="username" class="form-label fw-semibold text-secondary">Username</label>
          <div class="input-group has-validation">
            <!-- <span class="input-group-text bg-light border-end-0">
              <i class="bi bi-at text-muted"></i>
            </span> -->
            <input
              type="text"
              id="username"
              class="form-control bg-light"
              [class.is-invalid]="state() === 'taken' || (usernameControl.invalid && usernameControl.touched)"
              [class.is-valid]="state() === 'available'"
              [formControl]="usernameControl"
              placeholder="Enter a username..."
              autocomplete="off"
            />
            
            <!-- Floating Spinner for Loading State -->
            <div *ngIf="state() === 'loading'" class="position-absolute end-0 top-50 translate-middle-y pe-3" style="z-index: 5;">
              <div class="spinner-border spinner-border-sm text-primary" role="status">
                <span class="visually-hidden">Checking...</span>
              </div>
            </div>
          </div>

          <!-- Helper Messages -->
          <div class="mt-2 small">
            <div *ngIf="state() === 'idle' && !usernameControl.errors" class="text-muted">
              We'll check if this name is available as you type.
            </div>
            
            <div *ngIf="state() === 'loading'" class="text-primary d-flex align-items-center">
              <span class="spinner-grow spinner-grow-sm me-2" role="status" aria-hidden="true"></span>
              Verifying availability...
            </div>
            
            <div *ngIf="state() === 'available'" class="text-success fw-medium animate__animated animate__fadeIn">
              <i class="bi bi-check-circle-fill me-1"></i> Awesome! <strong>{{ usernameControl.value }}</strong> is available.
            </div>
            
            <div *ngIf="state() === 'taken'" class="text-danger fw-medium animate__animated animate__shakeX">
              <i class="bi bi-x-circle-fill me-1"></i> Sorry, <strong>{{ usernameControl.value }}</strong> is already taken.
            </div>

            <div *ngIf="state() === 'error'" class="text-warning fw-medium">
              <i class="bi bi-exclamation-triangle-fill me-1"></i> Verification failed. Please try again or check your connection.
            </div>

            <!-- Validation Errors -->
            <div *ngIf="usernameControl.errors?.['required'] && usernameControl.touched" class="text-danger">
              Username is required.
            </div>
            <div *ngIf="usernameControl.errors?.['minlength']" class="text-danger">
              Username must be at least 3 characters.
            </div>
          </div>
        </div>

        <div class="d-grid mt-4">
          <button 
            type="button" 
            class="btn btn-primary py-2 fw-bold shadow-sm" 
            [disabled]="state() !== 'available' || usernameControl.invalid"
            (click)="onSave()"
          >
            Confirm Identity
          </button>
        </div>
      </div>
    </div>

    <!-- Payload Preview (Debug/Exercise requirement) -->
    <div class="mt-4 animate__animated animate__fadeInUp" *ngIf="lastSavedPayload()">
      <div class="card bg-dark text-white p-3 rounded-3 shadow">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <small class="text-muted text-uppercase fw-bold ls-1">Last Saved Payload</small>
          <span class="badge bg-success">Success</span>
        </div>
        <pre class="mb-0 text-info" style="font-size: 0.85rem;">{{ lastSavedPayload() | json }}</pre>
      </div>
    </div>
  `,
  styles: [`
    .ls-1 { letter-spacing: 0.05rem; }
    .animate__animated { animation-duration: 0.4s; }
  `]
})
export class UsernameCheckerComponent implements OnInit {
  // UI State using Signals
  readonly state = signal<CheckerState>('idle');
  readonly lastSavedPayload = signal<any>(null);

  usernameControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.setupAsyncValidation();
  }

  private setupAsyncValidation(): void {
    this.usernameControl.valueChanges
      .pipe(
        // Set state to loading if we have enough characters
        tap((value) => {
          if (value.length >= 3) {
            this.state.set('loading');
          } else {
            this.state.set('idle');
          }
          this.lastSavedPayload.set(null); // Clear previous save result on change
        }),
        // Avoid spamming calls
        debounceTime(500),
        // Only proceed if value changed
        distinctUntilChanged(),
        // Only proceed if form is valid (length >= 3)
        filter(() => this.usernameControl.valid),
        // Switch to the API call, cancelling previous one if still pending
        switchMap((username) => 
          this.userService.checkUsernameAvailability(username).pipe(
            catchError((err) => {
              console.error('Validation Error:', err);
              this.state.set('error');
              return of(null); // Return null so the stream doesn't die
            })
          )
        )
      )
      .subscribe((isAvailable) => {
        if (isAvailable === null) {
          // Error already handled in catchError
          return;
        }

        if (isAvailable) {
          this.state.set('available');
        } else {
          this.state.set('taken');
        }
      });
  }

  onSave(): void {
    if (this.usernameControl.valid && this.state() === 'available') {
      const payload = {
        username: this.usernameControl.value,
        verifiedAt: new Date().toISOString(),
        status: 'verified'
      };
      
      console.log('Final JSON Payload:', payload);
      this.lastSavedPayload.set(payload);
    }
  }
}
