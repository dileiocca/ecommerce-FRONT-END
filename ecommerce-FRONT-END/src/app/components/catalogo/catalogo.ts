import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProdottoService, Prodotto } from '../../services/prodotto.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalogo.html',
  styleUrls: ['./catalogo.css']
})
export class CatalogoComponent implements OnInit {
  prodotti: Prodotto[] = [];
  prodottiFiltrati: Prodotto[] = [];
  categorie: string[] = [
    'Tutte',
    'T-shirt',
    'Felpe',
    'Giacche',
    'Pantaloni',
    'Jeans',
    'Shorts',
    'Camicie',
    'Cappelli',
    'Sneakers',
    'Accessori',
    'Vintage'
  ];

  categoriaSelezionata: string = 'Tutte';
  ordinamento: string = 'default';
  searchTerm: string = '';
  prezzoMin: number = 0;
  prezzoMax: number = 1000;
  isLoading: boolean = true;
  errorMessage: string = '';

  constructor(private prodottoService: ProdottoService) {}

  ngOnInit(): void {
    this.caricaProdotti();
  }

  caricaProdotti(): void {
    this.isLoading = true;
    this.prodottoService.getAllProducts().subscribe({
      next: (data: Prodotto[]) => {
        this.prodotti = data;
        this.prodottiFiltrati = data;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Errore nel caricamento dei prodotti:', error);
        this.errorMessage = 'Errore nel caricamento dei prodotti';
        this.isLoading = false;
      }
    });
  }

  filtraPerCategoria(categoria: string): void {
    this.categoriaSelezionata = categoria;
    this.applicaFiltri();
  }

  applicaFiltri(): void {
    let risultati = [...this.prodotti];

    if (this.categoriaSelezionata !== 'Tutte') {
      risultati = risultati.filter(p => p.categoria === this.categoriaSelezionata);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      risultati = risultati.filter(p =>
        p.nome.toLowerCase().includes(term) ||
        p.descrizione.toLowerCase().includes(term) ||
        p.marca.toLowerCase().includes(term)
      );
    }

    risultati = risultati.filter(p =>
      p.prezzo >= this.prezzoMin && p.prezzo <= this.prezzoMax
    );

    this.ordinaProdotti(risultati);
    this.prodottiFiltrati = risultati;
  }

  ordinaProdotti(prodotti: Prodotto[]): void {
    switch(this.ordinamento) {
      case 'prezzo-asc':
        prodotti.sort((a, b) => a.prezzo - b.prezzo);
        break;
      case 'prezzo-desc':
        prodotti.sort((a, b) => b.prezzo - a.prezzo);
        break;
      case 'nome-asc':
        prodotti.sort((a, b) => a.nome.localeCompare(b.nome));
        break;
      case 'nome-desc':
        prodotti.sort((a, b) => b.nome.localeCompare(a.nome));
        break;
      default:
        break;
    }
  }

  onOrdinamentoChange(): void {
    this.applicaFiltri();
  }

  onSearchChange(): void {
    this.applicaFiltri();
  }

  onPrezzoChange(): void {
    this.applicaFiltri();
  }

  resetFiltri(): void {
    this.categoriaSelezionata = 'Tutte';
    this.ordinamento = 'default';
    this.searchTerm = '';
    this.prezzoMin = 0;
    this.prezzoMax = 1000;
    this.prodottiFiltrati = [...this.prodotti];
  }

  aggiungiAlCarrello(prodotto: Prodotto): void {
    console.log('Aggiunto al carrello:', prodotto);
    // Implementa: this.carrelloService.aggiungi(prodotto);
  }

  visualizzaDettagli(prodotto: Prodotto): void {
    console.log('Visualizza dettagli:', prodotto);
    // Implementa: this.router.navigate(['/prodotto', prodotto.id]);
  }
}
