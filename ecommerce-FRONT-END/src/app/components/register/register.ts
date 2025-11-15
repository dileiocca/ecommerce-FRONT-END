import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  nome: string = '';
  cognome: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  // Metodo chiamato dal bottone
  register(): void {
    this.onSubmit();
  }

  onSubmit(): void {
    // Reset messaggi
    this.errorMessage = '';
    this.successMessage = '';

    // Validazione campi obbligatori
    if (!this.nome || !this.cognome || !this.email || !this.password) {
      this.errorMessage = 'Compila tutti i campi!';
      return;
    }

    // Validazione email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errorMessage = 'Email non valida!';
      return;
    }

    // Validazione password
    if (this.password.length < 6) {
      this.errorMessage = 'La password deve essere di almeno 6 caratteri!';
      return;
    }

    // Crea oggetto utente
    const newUser: User = {
      nome: this.nome,
      cognome: this.cognome,
      email: this.email,
      password: this.password
    };

    // Chiamata al servizio di registrazione
    this.isLoading = true;

    this.authService.register(newUser).subscribe({
      next: (response) => {
        console.log('Registrazione completata', response);
        this.successMessage = 'Registrazione completata! Reindirizzamento al login...';

        // Reindirizza al login dopo 2 secondi
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        console.error('Errore durante la registrazione', error);
        this.errorMessage = error.error?.message || 'Errore durante la registrazione. Riprova!';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
