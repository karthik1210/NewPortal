import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reimbursement',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="reimbursement-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Reimbursement Claims</h1>
      </div>
      
      <div class="content">
        <div class="coming-soon">
          <mat-icon class="large-icon">construction</mat-icon>
          <h2>Coming Soon</h2>
          <p>Reimbursement claims feature is under development.</p>
          <button mat-raised-button color="primary" (click)="goBack()">
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reimbursement-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    }
    
    .header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 2rem;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: white;
      
      h1 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
      }
    }
    
    .content {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 80px);
      padding: 2rem;
    }
    
    .coming-soon {
      text-align: center;
      background: white;
      padding: 3rem;
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      
      .large-icon {
        font-size: 4rem;
        width: 4rem;
        height: 4rem;
        color: #3b82f6;
        margin-bottom: 1rem;
      }
      
      h2 {
        color: #1e293b;
        margin: 0 0 1rem 0;
      }
      
      p {
        color: #64748b;
        margin: 0 0 2rem 0;
      }
    }
  `]
})
export class ReimbursementComponent {
  constructor(private router: Router) {}

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
