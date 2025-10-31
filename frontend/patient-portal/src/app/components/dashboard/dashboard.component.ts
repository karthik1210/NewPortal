import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../services/auth.service';

interface PatientInfo {
  id: string;
  name: string;
  mobileNumber: string;
  email: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  patientInfo: PatientInfo | null = null;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadPatientInfo();
    this.showWelcomeMessage();
  }

  private loadPatientInfo(): void {
    // Get patient info from auth service
    this.patientInfo = this.authService.getPatientInfo();
    
    // If no patient info found, set default values
    if (!this.patientInfo) {
      this.patientInfo = {
        id: 'PAT001',
        name: 'John Doe',
        mobileNumber: '9876543210',
        email: 'patient@example.com'
      };
    }
  }

  private showWelcomeMessage(): void {
    const patientName = this.patientInfo?.name || 'Valued Patient';
    this.snackBar.open(
      `Welcome to Insurance Portal, ${patientName}!`, 
      'Close', 
      {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['welcome-snackbar']
      }
    );
  }

  // Navigation Methods
  navigateToCashless(): void {
    this.router.navigate(['/cashless']);
  }

  navigateToReimbursement(): void {
    this.router.navigate(['/reimbursement']);
  }

  // Quick Action Methods
  viewPolicyDetails(): void {
    this.showComingSoon('Policy Details');
    // TODO: Implement policy details view
  }

  viewClaimHistory(): void {
    this.showComingSoon('Claim History');
    // TODO: Implement claim history view
  }

  findNetworkHospitals(): void {
    this.showComingSoon('Network Hospitals');
    // TODO: Implement hospital finder
  }

  downloadPolicyCard(): void {
    this.showComingSoon('E-Card Download');
    // TODO: Implement e-card download
  }

  contactSupport(): void {
    this.showComingSoon('Customer Support');
    // TODO: Implement support chat/call
  }

  viewBenefits(): void {
    this.showComingSoon('Benefits Guide');
    // TODO: Implement benefits guide
  }

  openEmergencyChat(): void {
    this.showComingSoon('Emergency Chat');
    // TODO: Implement emergency chat
  }

  private showComingSoon(feature: string): void {
    this.snackBar.open(
      `${feature} feature coming soon!`, 
      'OK', 
      {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        panelClass: ['info-snackbar']
      }
    );
  }

  logout(): void {
    // Use auth service logout method
    this.authService.logout().subscribe({
      next: () => {
        // Show logout message
        this.snackBar.open(
          'Logged out successfully', 
          'Close', 
          {
            duration: 2000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['success-snackbar']
          }
        );
        
        // Navigate to login
        this.router.navigate(['/login']);
      },
      error: (error) => {
        // Even if backend logout fails, clear local data and redirect
        console.warn('Backend logout failed, clearing local data:', error);
        
        // Clear local storage manually
        localStorage.removeItem('auth_token');
        localStorage.removeItem('patient_info');
        
        // Show logout message
        this.snackBar.open(
          'Logged out successfully', 
          'Close', 
          {
            duration: 2000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['success-snackbar']
          }
        );
        
        // Navigate to login
        this.router.navigate(['/login']);
      }
    });
  }
}
