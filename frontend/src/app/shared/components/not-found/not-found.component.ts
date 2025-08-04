import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="not-found-container">
      <div class="not-found-content fade-in">
        <div class="error-code text-gradient">404</div>
        <h1 class="error-title">Oops! Page Not Found</h1>
        <p class="error-description">
          The page you're looking for seems to have wandered off into the vast library of the internet.
        </p>
        
        <div class="error-visual">
          <div class="floating-book">📚</div>
          <div class="floating-question">❓</div>
          <div class="floating-compass">🧭</div>
        </div>

        <div class="error-actions">
          <a routerLink="/home" class="btn-gradient">Go Home</a>
          <a routerLink="/books" class="btn-secondary">Browse Books</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .not-found-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      text-align: center;
    }

    .not-found-content {
      max-width: 600px;
    }

    .error-code {
      font-size: 8rem;
      font-weight: 900;
      line-height: 1;
      margin-bottom: 1rem;
    }

    .error-title {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .error-description {
      font-size: 1.1rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin-bottom: 3rem;
    }

    .error-visual {
      position: relative;
      height: 200px;
      margin-bottom: 3rem;
    }

    .floating-book, .floating-question, .floating-compass {
      position: absolute;
      font-size: 3rem;
      animation: float 3s ease-in-out infinite;
    }

    .floating-book {
      left: 20%;
      top: 20%;
      animation-delay: 0s;
    }

    .floating-question {
      right: 20%;
      top: 40%;
      animation-delay: 1s;
    }

    .floating-compass {
      left: 50%;
      bottom: 20%;
      animation-delay: 2s;
      transform: translateX(-50%);
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(10deg); }
    }

    .error-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    @media (max-width: 768px) {
      .error-code {
        font-size: 5rem;
      }

      .error-title {
        font-size: 2rem;
      }

      .error-actions {
        flex-direction: column;
        align-items: center;
      }

      .floating-book, .floating-question, .floating-compass {
        font-size: 2rem;
      }
    }
  `]
})
export class NotFoundComponent {} 