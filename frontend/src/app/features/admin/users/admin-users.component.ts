import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User, UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-users-container">
      <!-- Header -->
      <div class="users-header modern-card fade-in">
        <h1 class="page-title text-gradient">User Management</h1>
        <div class="header-stats">
          <div class="stat-item">
            <span class="stat-number">{{ users.length }}</span>
            <span class="stat-label">Total Users</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ getCustomerCount() }}</span>
            <span class="stat-label">Customers</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ getAdminCount() }}</span>
            <span class="stat-label">Admins</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ getActiveCount() }}</span>
            <span class="stat-label">Active</span>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section modern-card">
        <div class="filters">
          <select class="form-control filter-select" [(ngModel)]="selectedRole" (change)="filterUsers()">
            <option value="">All Roles</option>
            <option value="CUSTOMER">Customers</option>
            <option value="ADMIN">Admins</option>
          </select>

          <select class="form-control filter-select" [(ngModel)]="selectedStatus" (change)="filterUsers()">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <input type="text" 
                 class="form-control search-filter" 
                 [(ngModel)]="searchTerm" 
                 (input)="filterUsers()"
                 placeholder="Search users...">

          <button class="btn-secondary" (click)="clearFilters()">
            Clear Filters
          </button>
        </div>
      </div>

      <!-- Users Table -->
      <div class="users-table-container modern-card">
        <div class="table-header">
          <h3>Users ({{ filteredUsers.length }})</h3>
          <div class="table-actions">
            <button class="btn-gradient" (click)="createNewAdmin()" disabled>
              + Add Admin
            </button>
          </div>
        </div>

        <div class="users-table">
          <div class="table-row table-header-row">
            <div class="table-cell">User</div>
            <div class="table-cell">Contact</div>
            <div class="table-cell">Role</div>
            <div class="table-cell">Status</div>
            <div class="table-cell">Joined</div>
            <div class="table-cell">Actions</div>
          </div>

          <div *ngFor="let user of filteredUsers; let i = index" 
               class="table-row fade-in" 
               [style.animation-delay]="(i * 0.03) + 's'">
            
            <div class="table-cell user-info">
              <div class="user-avatar">{{ getInitials(user.name) }}</div>
              <div class="user-details">
                <div class="user-name">{{ user.name }}</div>
                <div class="user-id">ID: {{ user.userId }}</div>
              </div>
            </div>
            
            <div class="table-cell contact-info">
              <div class="user-email">{{ user.email }}</div>
              <div class="user-phone">{{ user.phoneNumber || 'No phone' }}</div>
            </div>
            
            <div class="table-cell">
              <span class="role-badge" [class]="getRoleClass(user.role)">
                {{ user.role }}
              </span>
            </div>
            
            <div class="table-cell">
              <div class="status-toggle">
                <label class="toggle-switch">
                  <input type="checkbox" 
                         [checked]="user.isActive" 
                         (change)="toggleUserStatus(user)">
                  <span class="toggle-slider"></span>
                </label>
                <span class="status-text">{{ user.isActive ? 'Active' : 'Inactive' }}</span>
              </div>
            </div>
            
            <div class="table-cell join-date">
              {{ user.createdAt | date:'mediumDate' }}
            </div>
            
            <div class="table-cell actions">
              <button class="action-btn view-btn" (click)="viewUserDetails(user)" title="View Details">
                👁️
              </button>
              <button class="action-btn edit-btn" (click)="editUser(user)" title="Edit">
                ✏️
              </button>
              <button class="action-btn delete-btn" 
                      (click)="confirmDeleteUser(user)" 
                      title="Delete"
                      [disabled]="user.role === 'ADMIN'">
                🗑️
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="filteredUsers.length === 0" class="no-users">
          <div class="no-users-icon">👥</div>
          <h3>No users found</h3>
          <p>Try adjusting your filters to see users.</p>
        </div>
      </div>

      <!-- User Details Modal -->
      <div *ngIf="selectedUser" class="modal-overlay" (click)="closeUserDetails()">
        <div class="modal-content modern-card user-details-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>User Details</h2>
            <button class="close-btn" (click)="closeUserDetails()">✕</button>
          </div>

          <div class="user-details-content">
            <div class="user-profile">
              <div class="profile-avatar">{{ getInitials(selectedUser.name) }}</div>
              <div class="profile-info">
                <h3>{{ selectedUser.name }}</h3>
                <p>{{ selectedUser.email }}</p>
                <span class="role-badge" [class]="getRoleClass(selectedUser.role)">
                  {{ selectedUser.role }}
                </span>
              </div>
            </div>

            <div class="details-grid">
              <div class="detail-section">
                <h4>Personal Information</h4>
                <div class="detail-items">
                  <div class="detail-item">
                    <span class="label">User ID:</span>
                    <span class="value">{{ selectedUser.userId }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Name:</span>
                    <span class="value">{{ selectedUser.name }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Email:</span>
                    <span class="value">{{ selectedUser.email }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Phone:</span>
                    <span class="value">{{ selectedUser.phoneNumber || 'Not provided' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Address:</span>
                    <span class="value">{{ selectedUser.address || 'Not provided' }}</span>
                  </div>
                </div>
              </div>

              <div class="detail-section">
                <h4>Account Information</h4>
                <div class="detail-items">
                  <div class="detail-item">
                    <span class="label">Role:</span>
                    <span class="value">{{ selectedUser.role }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Status:</span>
                    <span class="value">{{ selectedUser.isActive ? 'Active' : 'Inactive' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Joined:</span>
                    <span class="value">{{ selectedUser.createdAt | date:'fullDate' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Last Updated:</span>
                    <span class="value">{{ selectedUser.updatedAt | date:'medium' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- User Statistics (simulated) -->
            <div class="detail-section">
              <h4>Activity Statistics</h4>
              <div class="stats-grid">
                <div class="stat-box">
                  <div class="stat-number">{{ getUserOrderCount(selectedUser) }}</div>
                  <div class="stat-label">Total Orders</div>
                </div>
                <div class="stat-box">
                  <div class="stat-number">\${{ getUserTotalSpent(selectedUser) }}</div>
                  <div class="stat-label">Total Spent</div>
                </div>
                <div class="stat-box">
                  <div class="stat-number">{{ getUserReviewCount(selectedUser) }}</div>
                  <div class="stat-label">Reviews</div>
                </div>
                <div class="stat-box">
                  <div class="stat-number">{{ getLastLoginDays(selectedUser) }}</div>
                  <div class="stat-label">Days Since Login</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-users-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .users-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem;
      margin-bottom: 2rem;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 900;
      margin: 0;
    }

    .header-stats {
      display: flex;
      gap: 2rem;
    }

    .stat-item {
      text-align: center;
    }

    .stat-number {
      display: block;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-500);
    }

    .stat-label {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .filters-section {
      padding: 1.5rem;
      margin-bottom: 2rem;
    }

    .filters {
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .filter-select {
      min-width: 150px;
    }

    .search-filter {
      flex: 1;
      max-width: 300px;
    }

    .users-table-container {
      padding: 2rem;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .table-header h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin: 0;
    }

    .users-table {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .table-row {
      display: grid;
      grid-template-columns: 250px 200px auto auto 120px auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      border-radius: 8px;
    }

    .table-header-row {
      background: var(--bg-secondary);
      font-weight: 600;
      border-bottom: 2px solid var(--gray-300);
    }

    .table-row:not(.table-header-row) {
      background: var(--bg-secondary);
      border: 1px solid var(--gray-200);
      transition: background 0.3s ease;
    }

    .table-row:not(.table-header-row):hover {
      background: var(--bg-tertiary);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-avatar {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 1.2rem;
    }

    .user-details .user-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .user-details .user-id {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .contact-info .user-email {
      color: var(--text-primary);
      font-size: 0.9rem;
    }

    .contact-info .user-phone {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .role-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .role-badge.customer {
      background: var(--primary-100);
      color: var(--primary-700);
    }

    .role-badge.admin {
      background: var(--secondary-100);
      color: var(--secondary-700);
    }

    .status-toggle {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .toggle-switch {
      position: relative;
      display: inline-block;
      width: 60px;
      height: 34px;
    }

    .toggle-switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .toggle-slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #ccc;
      transition: .4s;
      border-radius: 34px;
    }

    .toggle-slider:before {
      position: absolute;
      content: "";
      height: 26px;
      width: 26px;
      left: 4px;
      bottom: 4px;
      background-color: white;
      transition: .4s;
      border-radius: 50%;
    }

    input:checked + .toggle-slider {
      background-color: var(--success-500);
    }

    input:checked + .toggle-slider:before {
      transform: translateX(26px);
    }

    .status-text {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .join-date {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .action-btn {
      background: none;
      border: 1px solid var(--gray-300);
      padding: 0.5rem;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .action-btn:hover:not(:disabled) {
      background: var(--bg-tertiary);
    }

    .action-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .no-users {
      text-align: center;
      padding: 4rem 2rem;
    }

    .no-users-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .no-users h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .no-users p {
      color: var(--text-secondary);
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .user-details-modal {
      background: var(--bg-primary);
      border-radius: 12px;
      max-width: 700px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2rem 1rem;
      border-bottom: 1px solid var(--gray-200);
    }

    .modal-header h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-secondary);
      transition: color 0.3s ease;
    }

    .close-btn:hover {
      color: var(--text-primary);
    }

    .user-details-content {
      padding: 2rem;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 2rem;
      margin-bottom: 2rem;
      padding: 2rem;
      background: var(--bg-secondary);
      border-radius: 12px;
    }

    .profile-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 2rem;
    }

    .profile-info h3 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .profile-info p {
      color: var(--text-secondary);
      margin-bottom: 1rem;
    }

    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .detail-section h4 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .detail-items {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
    }

    .detail-item .label {
      font-weight: 500;
      color: var(--text-secondary);
    }

    .detail-item .value {
      color: var(--text-primary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 1rem;
    }

    .stat-box {
      text-align: center;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;
      border: 1px solid var(--gray-200);
    }

    .stat-box .stat-number {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-500);
      display: block;
      margin-bottom: 0.25rem;
    }

    .stat-box .stat-label {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    @media (max-width: 768px) {
      .admin-users-container {
        padding: 1rem;
      }

      .users-header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .page-title {
        font-size: 2rem;
      }

      .header-stats {
        justify-content: center;
        flex-wrap: wrap;
      }

      .filters {
        flex-direction: column;
        align-items: stretch;
      }

      .table-row {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }

      .table-header-row {
        display: none;
      }

      .user-profile {
        flex-direction: column;
        text-align: center;
      }

      .details-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminUsersComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  selectedUser: User | null = null;
  
  selectedRole = '';
  selectedStatus = '';
  searchTerm = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    // Simulated user data - replace with actual service call
    this.users = [
      {
        userId: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: UserRole.CUSTOMER,
        isActive: true,
        phoneNumber: '+1234567890',
        address: '123 Main St, City, State',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15')
      },
      {
        userId: 2,
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        role: UserRole.ADMIN,
        isActive: true,
        phoneNumber: '+1234567891',
        address: '456 Oak Ave, City, State',
        createdAt: new Date('2024-02-10'),
        updatedAt: new Date('2024-02-10')
      },
      // Add more simulated users...
    ];
    
    this.filteredUsers = [...this.users];
  }

  filterUsers() {
    let filtered = [...this.users];

    // Role filter
    if (this.selectedRole) {
      filtered = filtered.filter(user => user.role === this.selectedRole);
    }

    // Status filter
    if (this.selectedStatus) {
      const isActive = this.selectedStatus === 'active';
      filtered = filtered.filter(user => user.isActive === isActive);
    }

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.userId.toString().includes(term)
      );
    }

    this.filteredUsers = filtered;
  }

  clearFilters() {
    this.selectedRole = '';
    this.selectedStatus = '';
    this.searchTerm = '';
    this.filteredUsers = [...this.users];
  }

  toggleUserStatus(user: User) {
    user.isActive = !user.isActive;
    // Implement API call to update user status
    console.log(`User ${user.name} is now ${user.isActive ? 'active' : 'inactive'}`);
  }

  viewUserDetails(user: User) {
    this.selectedUser = user;
  }

  closeUserDetails() {
    this.selectedUser = null;
  }

  editUser(user: User) {
    // Implement edit user functionality
    console.log('Edit user:', user);
  }

  confirmDeleteUser(user: User) {
    if (confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      this.deleteUser(user);
    }
  }

  deleteUser(user: User) {
    // Implement delete user functionality
    this.users = this.users.filter(u => u.userId !== user.userId);
    this.filterUsers();
    console.log('User deleted:', user);
  }

  createNewAdmin() {
    // Implement create new admin functionality
    console.log('Create new admin functionality not implemented yet');
  }

  getCustomerCount(): number {
    return this.users.filter(user => user.role === UserRole.CUSTOMER).length;
  }

  getAdminCount(): number {
    return this.users.filter(user => user.role === UserRole.ADMIN).length;
  }

  getActiveCount(): number {
    return this.users.filter(user => user.isActive).length;
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n.charAt(0).toUpperCase()).join('').substring(0, 2);
  }

  getRoleClass(role: string): string {
    return role.toLowerCase();
  }

  // Simulated user statistics
  getUserOrderCount(user: User): number {
    return Math.floor(Math.random() * 20) + 1;
  }

  getUserTotalSpent(user: User): string {
    return (Math.random() * 1000 + 50).toFixed(2);
  }

  getUserReviewCount(user: User): number {
    return Math.floor(Math.random() * 10);
  }

  getLastLoginDays(user: User): number {
    return Math.floor(Math.random() * 30);
  }
} 