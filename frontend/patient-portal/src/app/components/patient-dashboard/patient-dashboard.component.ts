import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatSnackBarModule
  ],
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.scss']
})
export class PatientDashboardComponent implements OnInit {
  patientInfo: any = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadPatientInfo();
    this.checkAuthentication();
  }

  private loadPatientInfo(): void {
    this.patientInfo = this.authService.getPatientInfo();
  }

  private checkAuthentication(): void {
    if (!this.authService.hasValidToken()) {
      this.router.navigate(['/login']);
    }
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.snackBar.open('Logged out successfully', 'Close', { duration: 3000 });
        this.router.navigate(['/login']);
      },
      error: () => {
        // Even if logout fails on server, clear local data
        this.authService.refreshAuthStatus();
        this.router.navigate(['/login']);
      }
    });
  }
}
