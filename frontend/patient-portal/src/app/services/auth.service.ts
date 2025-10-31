import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface LoginRequest {
  patientId: string;
  mobileNumber: string;
}

export interface LoginResponse {
  sessionId: string;
  message: string;
}

export interface OtpVerificationRequest {
  sessionId: string;
  otp: string;
}

export interface OtpVerificationResponse {
  token: string;
  patientInfo: {
    id: string;
    name: string;
    mobileNumber: string;
    email?: string;
  };
}

export interface EmailOtpRequest {
  sessionId: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_BASE_URL = 'http://localhost:8080/api/v1';
  private readonly AUTH_TOKEN_KEY = 'auth_token';
  private readonly PATIENT_INFO_KEY = 'patient_info';
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasValidToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Initiate login process - sends OTP to mobile number
   */
  initiateLogin(patientId: string, mobileNumber: string): Observable<LoginResponse> {
    const request: LoginRequest = { patientId, mobileNumber };
    
    return this.http.post<LoginResponse>(`${this.API_BASE_URL}/auth/login`, request, {
      headers: this.getHeaders()
    });
  }

  /**
   * Send OTP to email address
   */
  sendOtpToEmail(sessionId: string, email: string): Observable<any> {
    const request: EmailOtpRequest = { sessionId, email };
    
    return this.http.post(`${this.API_BASE_URL}/auth/send-email-otp`, request, {
      headers: this.getHeaders()
    });
  }

  /**
   * Resend OTP to the same method used initially
   */
  resendOtp(sessionId: string): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/auth/resend-otp`, { sessionId }, {
      headers: this.getHeaders()
    });
  }

  /**
   * Verify OTP and complete authentication
   */
  verifyOtp(sessionId: string, otp: string): Observable<OtpVerificationResponse> {
    const request: OtpVerificationRequest = { sessionId, otp };
    
    return this.http.post<OtpVerificationResponse>(`${this.API_BASE_URL}/auth/verify-otp`, request, {
      headers: this.getHeaders()
    }).pipe(
      tap(response => {
        if (response.token) {
          this.setAuthToken(response.token);
          this.setPatientInfo(response.patientInfo);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  /**
   * Logout user and clear stored data
   */
  logout(): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/auth/logout`, {}, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(() => {
        this.clearAuthData();
      })
    );
  }

  /**
   * Get current authentication token
   */
  getAuthToken(): string | null {
    return localStorage.getItem(this.AUTH_TOKEN_KEY);
  }

  /**
   * Get current patient information
   */
  getPatientInfo(): any {
    const patientInfo = localStorage.getItem(this.PATIENT_INFO_KEY);
    return patientInfo ? JSON.parse(patientInfo) : null;
  }

  /**
   * Check if user has a valid token
   */
  hasValidToken(): boolean {
    const token = this.getAuthToken();
    if (!token) return false;
    
    try {
      // Basic JWT token validation (check if it's not expired)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch (error) {
      return false;
    }
  }

  /**
   * Refresh authentication status
   */
  refreshAuthStatus(): void {
    this.isAuthenticatedSubject.next(this.hasValidToken());
  }

  /**
   * Private helper methods
   */
  private setAuthToken(token: string): void {
    localStorage.setItem(this.AUTH_TOKEN_KEY, token);
  }

  private setPatientInfo(patientInfo: any): void {
    localStorage.setItem(this.PATIENT_INFO_KEY, JSON.stringify(patientInfo));
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.AUTH_TOKEN_KEY);
    localStorage.removeItem(this.PATIENT_INFO_KEY);
    this.isAuthenticatedSubject.next(false);
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getAuthToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }
}
