import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="profile-container">
      <!-- Profile Header -->
      <div class="profile-header modern-card fade-in">
        <div class="profile-avatar">
          <div class="avatar-placeholder">{{ getInitials() }}</div>
        </div>
        <div class="profile-basic-info">
          <h1 class="profile-name text-gradient">{{ currentUser?.name }}</h1>
          <p class="profile-email">{{ currentUser?.email }}</p>
          <span class="profile-role">{{ currentUser?.role }}</span>
        </div>
      </div>

      <div class="profile-content">
        <!-- Personal Information -->
        <div class="profile-section modern-card fade-in" style="animation-delay: 0.1s">
          <h2 class="section-title">Personal Information</h2>
          
          <form [formGroup]="profileForm" (ngSubmit)="updateProfile()" class="profile-form">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" 
                     class="form-control"
                     formControlName="name"
                     placeholder="Enter your full name">
              <div class="error-message" *ngIf="profileForm.get('name')?.invalid && profileForm.get('name')?.touched">
                <span *ngIf="profileForm.get('name')?.errors?.['required']">Name is required</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" 
                     class="form-control"
                     formControlName="email"
                     placeholder="Enter your email"
                     readonly>
              <small class="form-hint">Email cannot be changed</small>
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input type="tel" 
                     class="form-control"
                     formControlName="phoneNumber"
                     placeholder="Enter your phone number">
            </div>

            <div class="form-group">
              <label class="form-label">Address</label>
              <textarea class="form-control"
                        formControlName="address"
                        placeholder="Enter your address"
                        rows="3"></textarea>
            </div>

            <div class="form-actions">
              <button type="submit" 
                      class="btn-gradient"
                      [disabled]="profileForm.invalid || isUpdating">
                <span *ngIf="!isUpdating">Update Profile</span>
                <span *ngIf="isUpdating" class="loading-text">
                  <div class="spinner"></div>
                  Updating...
                </span>
              </button>
            </div>
          </form>
        </div>

        <!-- Change Password -->
        <div class="profile-section modern-card fade-in" style="animation-delay: 0.2s">
          <h2 class="section-title">Change Password</h2>
          
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="password-form">
            <div class="form-group">
              <label class="form-label">Current Password</label>
              <input type="password" 
                     class="form-control"
                     formControlName="currentPassword"
                     placeholder="Enter current password">
              <div class="error-message" *ngIf="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched">
                <span *ngIf="passwordForm.get('currentPassword')?.errors?.['required']">Current password is required</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">New Password</label>
              <input type="password" 
                     class="form-control"
                     formControlName="newPassword"
                     placeholder="Enter new password">
              <div class="error-message" *ngIf="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched">
                <span *ngIf="passwordForm.get('newPassword')?.errors?.['required']">New password is required</span>
                <span *ngIf="passwordForm.get('newPassword')?.errors?.['minlength']">Password must be at least 6 characters</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Confirm New Password</label>
              <input type="password" 
                     class="form-control"
                     formControlName="confirmPassword"
                     placeholder="Confirm new password">
              <div class="error-message" *ngIf="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched">
                <span *ngIf="passwordForm.get('confirmPassword')?.errors?.['required']">Please confirm your password</span>
                <span *ngIf="passwordForm.errors?.['passwordMismatch']">Passwords do not match</span>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" 
                      class="btn-secondary"
                      [disabled]="passwordForm.invalid || isChangingPassword">
                <span *ngIf="!isChangingPassword">Change Password</span>
                <span *ngIf="isChangingPassword" class="loading-text">
                  <div class="spinner"></div>
                  Changing...
                </span>
              </button>
            </div>
          </form>
        </div>

        <!-- Account Actions -->
        <div class="profile-section modern-card fade-in" style="animation-delay: 0.3s">
          <h2 class="section-title">Account Actions</h2>
          
          <div class="account-actions">
            <div class="action-item">
              <div class="action-info">
                <h3>Download Your Data</h3>
                <p>Get a copy of all your account data and order history</p>
              </div>
              <button class="btn-secondary action-btn" disabled>
                Download Data
              </button>
            </div>

            <div class="action-item">
              <div class="action-info">
                <h3>Delete Account</h3>
                <p>Permanently delete your account and all associated data</p>
              </div>
              <button class="btn-danger action-btn" (click)="confirmDeleteAccount()">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Success Messages -->
      <div *ngIf="successMessage" class="success-toast fade-in">
        {{ successMessage }}
      </div>

      <!-- Error Messages -->
      <div *ngIf="errorMessage" class="error-toast fade-in">
        {{ errorMessage }}
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 2rem;
      padding: 2rem;
      margin-bottom: 2rem;
    }

    .profile-avatar {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .avatar-placeholder {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      font-weight: bold;
      color: white;
    }

    .profile-basic-info {
      flex: 1;
    }

    .profile-name {
      font-size: 2.5rem;
      font-weight: 900;
      margin-bottom: 0.5rem;
    }

    .profile-email {
      font-size: 1.1rem;
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }

    .profile-role {
      background: var(--primary-100);
      color: var(--primary-700);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    [data-theme="dark"] .profile-role {
      background: var(--primary-900);
      color: var(--primary-300);
    }

    .profile-content {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .profile-section {
      padding: 2rem;
    }

    .section-title {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 2rem;
      color: var(--text-primary);
    }

    .profile-form, .password-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-hint {
      font-size: 0.8rem;
      color: var(--text-secondary);
      margin-top: 0.25rem;
    }

    .error-message {
      color: var(--error-500);
      font-size: 0.875rem;
      margin-top: 0.5rem;
    }

    .loading-text {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .account-actions {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .action-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2rem;
      padding: 1.5rem;
      border: 1px solid var(--gray-200);
      border-radius: 8px;
      background: var(--bg-secondary);
    }

    .action-info h3 {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .action-info p {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .action-btn {
      white-space: nowrap;
    }

    .btn-danger {
      background: var(--error-500);
      color: white;
      border: 1px solid var(--error-500);
      padding: 0.75rem 1.5rem;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-danger:hover {
      background: #dc2626;
      border-color: #dc2626;
    }

    .success-toast, .error-toast {
      position: fixed;
      top: 2rem;
      right: 2rem;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      z-index: 1000;
    }

    .success-toast {
      background: var(--success-100);
      color: var(--success-700);
      border: 1px solid var(--success-300);
    }

    .error-toast {
      background: var(--error-100);
      color: var(--error-700);
      border: 1px solid var(--error-300);
    }

    @media (max-width: 768px) {
      .profile-container {
        padding: 1rem;
      }

      .profile-header {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
      }

      .profile-name {
        font-size: 2rem;
      }

      .action-item {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .success-toast, .error-toast {
        right: 1rem;
        left: 1rem;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileForm: FormGroup;
  passwordForm: FormGroup;
  isUpdating = false;
  isChangingPassword = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: [''],
      address: ['']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.profileForm.patchValue({
        name: this.currentUser.name,
        email: this.currentUser.email,
        phoneNumber: this.currentUser.phoneNumber || '',
        address: this.currentUser.address || ''
      });
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  updateProfile() {
    if (this.profileForm.valid) {
      this.isUpdating = true;
      this.clearMessages();

      // Simulate API call - replace with actual service call
      setTimeout(() => {
        this.isUpdating = false;
        this.showSuccessMessage('Profile updated successfully!');
      }, 1500);
    }
  }

  changePassword() {
    if (this.passwordForm.valid) {
      this.isChangingPassword = true;
      this.clearMessages();

      // Simulate API call - replace with actual service call
      setTimeout(() => {
        this.isChangingPassword = false;
        this.passwordForm.reset();
        this.showSuccessMessage('Password changed successfully!');
      }, 1500);
    }
  }

  confirmDeleteAccount() {
    const confirmation = confirm(
      'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.'
    );
    
    if (confirmation) {
      const doubleConfirmation = confirm(
        'This is your final warning. Are you absolutely sure you want to delete your account?'
      );
      
      if (doubleConfirmation) {
        // Simulate account deletion - replace with actual service call
        alert('Account deletion requested. You will receive an email with further instructions.');
      }
    }
  }

  getInitials(): string {
    if (!this.currentUser?.name) return 'U';
    return this.currentUser.name
      .split(' ')
      .map(name => name.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  }

  showSuccessMessage(message: string) {
    this.successMessage = message;
    setTimeout(() => this.successMessage = '', 3000);
  }

  showErrorMessage(message: string) {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = '', 3000);
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }
} 