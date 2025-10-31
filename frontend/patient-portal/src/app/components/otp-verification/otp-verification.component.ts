import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatRadioModule } from '@angular/material/radio';

import { AuthService } from '../../services/auth.service';

export interface OtpDialogData {
  sessionId: string;
  mobileNumber: string;
  patientId: string;
}

@Component({
  selector: 'app-otp-verification',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatRadioModule
  ],
  templateUrl: './otp-verification.component.html',
  styleUrls: ['./otp-verification.component.scss']
})
export class OtpVerificationComponent implements OnInit {
  otpForm!: FormGroup;
  emailForm!: FormGroup;
  isLoading = false;
  isVerifying = false;
  showEmailInput = false;
  selectedMethod = 'mobile';
  countdown = 30;
  canResend = false;
  private countdownInterval: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<OtpVerificationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: OtpDialogData
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.startCountdown();
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  private initializeForms(): void {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onMethodChange(method: string): void {
    this.selectedMethod = method;
    if (method === 'email') {
      this.showEmailInput = true;
    } else {
      this.showEmailInput = false;
      this.sendOtp();
    }
  }

  sendOtpToEmail(): void {
    if (this.emailForm.valid) {
      this.isLoading = true;
      const email = this.emailForm.get('email')?.value;
      
      this.authService.sendOtpToEmail(this.data.sessionId, email).subscribe({
        next: () => {
          this.isLoading = false;
          this.showEmailInput = false;
          this.resetCountdown();
          this.snackBar.open('OTP sent to your email', 'Close', { duration: 3000 });
        },
        error: (error) => {
          this.isLoading = false;
          this.snackBar.open(
            error.error?.message || 'Failed to send OTP to email',
            'Close',
            { duration: 5000 }
          );
        }
      });
    }
  }

  verifyOtp(): void {
    if (this.otpForm.valid) {
      this.isVerifying = true;
      const otp = this.otpForm.get('otp')?.value;

      this.authService.verifyOtp(this.data.sessionId, otp).subscribe({
        next: (response) => {
          this.isVerifying = false;
          console.log('OTP verification successful:', response);
          
          // Store patient info if available
          if (response.patientInfo) {
            localStorage.setItem('patient_info', JSON.stringify(response.patientInfo));
          }
          
          this.snackBar.open('Login successful!', 'Close', { duration: 2000 });
          
          // Close dialog with success result
          setTimeout(() => {
            this.dialogRef.close({ success: true, token: response.token, patientInfo: response.patientInfo });
          }, 500); // Small delay to show the success message
        },
        error: (error) => {
          this.isVerifying = false;
          this.snackBar.open(
            error.error?.message || 'Invalid OTP. Please try again.',
            'Close',
            { duration: 5000 }
          );
          this.otpForm.get('otp')?.setValue('');
        }
      });
    }
  }

  sendOtp(): void {
    this.isLoading = true;
    this.authService.resendOtp(this.data.sessionId).subscribe({
      next: () => {
        this.isLoading = false;
        this.resetCountdown();
        this.snackBar.open('OTP sent successfully', 'Close', { duration: 3000 });
      },
      error: (error) => {
        this.isLoading = false;
        this.snackBar.open(
          error.error?.message || 'Failed to send OTP',
          'Close',
          { duration: 5000 }
        );
      }
    });
  }

  private startCountdown(): void {
    this.canResend = false;
    this.countdown = 30;
    this.countdownInterval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        this.canResend = true;
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }

  private resetCountdown(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    this.startCountdown();
  }

  onCancel(): void {
    this.dialogRef.close({ success: false });
  }

  getOtpErrorMessage(): string {
    const otpControl = this.otpForm.get('otp');
    if (otpControl?.hasError('required')) {
      return 'OTP is required';
    }
    if (otpControl?.hasError('pattern')) {
      return 'OTP must be 6 digits';
    }
    return '';
  }

  getEmailErrorMessage(): string {
    const emailControl = this.emailForm.get('email');
    if (emailControl?.hasError('required')) {
      return 'Email is required';
    }
    if (emailControl?.hasError('email')) {
      return 'Please enter a valid email';
    }
    return '';
  }
}
