import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProdottoService, Prodotto } from '../../services/prodotto.service';
import { CarrelloService } from '../../services/carrello.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css']
})
export class ProductDetailComponent implements OnInit {
  prodotto: Prodotto | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';
  isAddingToCart: boolean = false;

  taglie: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  tagliaSelezionata: string = 'M';
  quantita: number = 1;
  userId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private prodottoService: ProdottoService,
    private carrelloService: CarrelloService,
    private authService: AuthService
  ) {
    const userIdStr = this.authService.getUserId();
    this.userId = userIdStr ? parseInt(userIdStr) : 0;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.caricaProdotto(id);
    } else {
      this.errorMessage = 'ID prodotto non valido';
      this.isLoading = false;
    }
  }

  caricaProdotto(id: number): void {
    this.isLoading = true;
    this.prodottoService.getProductById(id).subscribe({
      next: (data: Prodotto) => {
        this.prodotto = data;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Errore nel caricamento del prodotto:', error);
        this.errorMessage = 'Prodotto non trovato';
        this.isLoading = false;
      }
    });
  }

  incrementaQuantita(): void {
    if (this.quantita < 10) {
      this.quantita++;
    }
  }

  decrementaQuantita(): void {
    if (this.quantita > 1) {
      this.quantita--;
    }
  }

  aggiungiAlCarrello(): void {
    if (!this.prodotto) return;

    if (!this.userId || this.userId === 0) {
      alert('⚠️ Devi effettuare il login per aggiungere prodotti al carrello');
      this.router.navigate(['/login']);
      return;
    }

    this.isAddingToCart = true;

    const request = {
      userId: this.userId,
      productId: this.prodotto.id,
      quantity: this.quantita,
      taglia: this.tagliaSelezionata
    };

    this.carrelloService.addToCart(request).subscribe({
      next: (response) => {
        console.log('Prodotto aggiunto al carrello:', response);
        this.carrelloService.cartChanged.next();
        alert(`✅ ${this.prodotto?.nome} aggiunto al carrello!`);
        this.isAddingToCart = false;
      },
      error: (error) => {
        console.error('Errore nell\'aggiunta al carrello:', error);
        alert('❌ Errore nell\'aggiunta al carrello');
        this.isAddingToCart = false;
      }
    });
  }

  tornaAlCatalogo(): void {
    this.router.navigate(['/catalogo']);
  }

  vaiAlCarrello(): void {
    this.router.navigate(['/carrello']);
  }
}
