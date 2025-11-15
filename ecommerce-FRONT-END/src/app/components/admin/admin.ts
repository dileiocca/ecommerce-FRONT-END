import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { OrdineService } from '../../services/ordine.service';
import { IndirizzoService } from '../../services/indirizzo.service';
import { MetodoPagamentoService } from '../../services/metodo-pagamento.service';
import { ProdottoService, Prodotto } from '../../services/prodotto.service';
import { CategoriaService } from '../../services/categoria.service';
import { User } from '../../models/user';
import { Indirizzo } from '../../models/indirizzo';
import { MetodoPagamento } from '../../models/metodo-pagamento';
import { Ordine } from '../../models/ordine';
import { DettagliOrdini } from '../../models/dettagli-ordini';
import { Categoria } from '../../models/categoria';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent implements OnInit {
  // Admin data
  dashboardData: any = null;
  products: Prodotto[] = [];
  productFormModel: Prodotto = this.resetProductForm();
  editingProduct: boolean = false;
  categorie: Categoria[] = [];

  // Form prodotto semplificato
  prodotto: any = {
    nome: '',
    marca: '',
    categoria: '',
    prezzo: 0,
    descrizione: '',
    immagine: ''
  };

  disponibilita: any[] = [{ taglia: '', colore: '', quantita: 0 }];
  taglie: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  colori: string[] = ['Nero', 'Bianco', 'Blu', 'Rosso', 'Verde', 'Giallo'];

  // Messages
  message: { text: string; type: 'success' | 'error' } | null = null;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  // Loading states
  isLoading: boolean = false;
  loadingAdmin: boolean = false;
  loading: boolean = true;

  // User data
  userId: number | null = null;
  user: User | null = null;
  users: User[] = [];

  // Orders & reviews
  orders: Ordine[] = [];
  reviews: any[] = [];
  recensioniUtente: Record<number, any[]> = {};
  ordini: Ordine[] = [];
  dettagliOrdini: { [orderId: number]: DettagliOrdini[] } = {};
  loadingDetails: { [orderId: number]: boolean } = {};

  // Addresses & payments
  indirizzi: Indirizzo[] = [];
  metodiPagamento: MetodoPagamento[] = [];

  // Products
  prodotti: { [prodottoId: number]: Prodotto } = {};
  nuoveDisponibilita: { taglia: string; quantita: number }[] = [];
  tagliaTemp: string = '';
  quantitaTemp: number = 0;

  // UI
  activeTab: string = 'profile';
  error: string | null = null;

  constructor(
    public router: Router, // ✅ DEVE ESSERE PUBLIC
    private userService: UserService,
    private ordineService: OrdineService,
    private indirizzoService: IndirizzoService,
    private metodoPagamentoService: MetodoPagamentoService,
    private prodottoService: ProdottoService,
    private categoriaService: CategoriaService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    const userIdStr = localStorage.getItem('userId');
    if (!userIdStr) {
      this.router.navigate(['/login']);
      return;
    }

    this.userId = parseInt(userIdStr);
    this.loadUserData();
  }

  loadUserData(): void {
    if (!this.userId) return;
    this.loading = true;

    this.userService.getUserProfile(this.userId).subscribe({
      next: (data) => {
        this.user = data;
        this.loading = false;

        // @ts-ignore
        if (!this.user.ruolo) {
          this.router.navigate(['/profilo']);
        }
      },
      error: (err) => {
        console.error('Error loading user data:', err);
        this.error = 'Impossibile caricare i dati del profilo.';
        this.loading = false;
      }
    });

    this.indirizzoService.findByUtenteId(this.userId).subscribe({
      next: (data) => {
        this.indirizzi = data;
      },
      error: (err) => {
        console.error('Error loading addresses:', err);
      }
    });

    this.metodoPagamentoService.getMetodiPagamentoUtente(this.userId).subscribe({
      next: (data) => {
        this.metodiPagamento = data;
      },
      error: (error) => {
        console.error('Errore nel caricamento dei metodi di pagamento:', error);
      }
    });
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
    switch (tab) {
      case 'dashboard':
        this.loadDashboardData();
        break;
      case 'manage-products':
        this.loadProducts();
        this.loadCategorie();
        break;
      case 'manage-users':
        this.loadUsers();
        break;
    }
  }

  loadCategorie(): void {
    this.categoriaService.getAllCategories().subscribe({
      next: (data) => {
        this.categorie = data;
      },
      error: (err) => {
        console.error('Errore caricamento categorie:', err);
      }
    });
  }

  loadDashboardData(): void {
    this.loadingAdmin = true;
    setTimeout(() => {
      this.dashboardData = { utentiTotali: 120, ordiniTotali: 350 };
      this.loadingAdmin = false;
    }, 1000);
  }

  loadProducts(): void {
    this.loadingAdmin = true;
    this.error = null;

    console.log('🔍 Caricamento prodotti in corso...');
    console.log('📍 URL API:', this.prodottoService['apiUrl']);

    this.prodottoService.getAllProducts().subscribe({
      next: (data) => {
        console.log('✅ Prodotti ricevuti:', data);
        this.products = data || []; // Fallback a array vuoto
        this.loadingAdmin = false;

        if (this.products.length === 0) {
          console.warn('⚠️ Nessun prodotto trovato nel database');
        }
      },
      error: (err) => {
        console.error('❌ ERRORE CARICAMENTO PRODOTTI:', err);
        this.loadingAdmin = false;

        // Gestione errori specifici
        if (err.status === 0) {
          this.error = 'Impossibile contattare il server. Verifica che il backend sia attivo.';
          console.error('💡 Suggerimento: Il backend è in esecuzione su http://localhost:3000?');
        } else if (err.status === 401) {
          this.error = 'Non autorizzato. Effettua nuovamente il login.';
          console.error('💡 Suggerimento: Token scaduto o non valido');
        } else if (err.status === 403) {
          this.error = 'Accesso negato. Non hai i permessi necessari.';
        } else if (err.status === 404) {
          this.error = 'Endpoint non trovato. Verifica l\'URL dell\'API.';
          console.error('💡 URL chiamato:', err.url);
        } else if (err.status === 500) {
          this.error = 'Errore del server. Controlla i log del backend.';
        } else {
          this.error = `Errore caricamento prodotti: ${err.message || 'Errore sconosciuto'}`;
        }

        console.error('📋 Dettagli completi:', {
          status: err.status,
          statusText: err.statusText,
          message: err.message,
          url: err.url,
          error: err.error
        });
      }
    });
  }

  // ✅ METODI PER IL FORM PRODOTTO

  salvaProdotto(): void {
    this.isLoading = true;

    const payload = {
      prodotto: {
        nome: this.prodotto.nome,
        descrizione: this.prodotto.descrizione,
        prezzo: this.prodotto.prezzo,
        categoria: this.prodotto.categoria,
        marca: this.prodotto.marca,
        immagine: this.prodotto.immagine
      },
      disponibilita: this.disponibilita.filter(
        (d) => d.taglia && d.colore && d.quantita > 0
      )
    };

    if (payload.disponibilita.length === 0) {
      this.showMessage('Aggiungi almeno una disponibilità valida', 'error');
      this.isLoading = false;
      return;
    }

    this.prodottoService.addProduct(payload).subscribe({
      next: (res) => {
        console.log('✅ Prodotto salvato:', res);
        this.showMessage('Prodotto salvato con successo!', 'success');
        this.loadProducts();
        this.resetForm();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Errore:', err);
        this.showMessage('Errore durante il salvataggio del prodotto', 'error');
        this.isLoading = false;
      }
    });
  }

  resetForm(): void {
    this.prodotto = {
      nome: '',
      marca: '',
      categoria: '',
      prezzo: 0,
      descrizione: '',
      immagine: ''
    };
    this.disponibilita = [{ taglia: '', colore: '', quantita: 0 }];
    this.isLoading = false;
  }

  rimuoviDisponibilita(index: number): void {
    if (this.disponibilita.length > 1) {
      this.disponibilita.splice(index, 1);
    }
  }

  aggiungiNuovaDisponibilita(): void {
    this.disponibilita.push({ taglia: '', colore: '', quantita: 0 });
  }

  showMessage(text: string, type: 'success' | 'error'): void {
    this.message = { text, type };
    setTimeout(() => {
      this.message = null;
    }, 3000);
  }

  // Metodi esistenti...

  editProduct(prod: Prodotto): void {
    this.productFormModel = { ...prod };
    this.editingProduct = true;
  }

  cancelEdit(): void {
    this.editingProduct = false;
    this.productFormModel = this.resetProductForm();
  }

  onSubmitProduct(): void {
    if (this.productFormModel.scontato && this.productFormModel.percentualeSconto) {
      const sconto =
        (this.productFormModel.prezzo * this.productFormModel.percentualeSconto) / 100;
      this.productFormModel.prezzo = +(
        this.productFormModel.prezzo - sconto
      ).toFixed(2);
    }

    if (this.nuoveDisponibilita.length === 0) {
      alert('Aggiungi almeno una taglia con quantità per il prodotto.');
      return;
    }

    const payload = {
      prodotto: this.productFormModel,
      disponibilita: this.nuoveDisponibilita
    };

    if (this.editingProduct) {
      this.prodottoService.updateProduct(this.productFormModel).subscribe({
        next: () => {
          this.loadProducts();
          this.cancelEdit();
        },
        error: (err) => console.error('Errore aggiornamento prodotto:', err)
      });
    } else {
      this.prodottoService.addProduct(payload).subscribe({
        next: (res) => {
          console.log('✅ Prodotto creato con risposta:', res);
          this.loadProducts();
          this.productFormModel = this.resetProductForm();
          this.nuoveDisponibilita = [];
          this.successMessage = 'Prodotto aggiunto con successo!';
          setTimeout(() => (this.successMessage = null), 3000);
        },
        error: (err) => {
          console.error('❌ Errore creazione prodotto:', err);
          this.errorMessage = 'Errore durante la creazione del prodotto.';
          setTimeout(() => (this.errorMessage = null), 3000);
        }
      });
    }
  }

  aggiungiDisponibilita() {
    if (this.tagliaTemp && this.quantitaTemp > 0) {
      this.nuoveDisponibilita.push({
        taglia: this.tagliaTemp,
        quantita: this.quantitaTemp
      });
      this.tagliaTemp = '';
      this.quantitaTemp = 0;
    }
  }

  deleteProduct(id: number): void {
    if (confirm('Sei sicuro di voler eliminare questo prodotto?')) {
      this.prodottoService.deleteProduct(id).subscribe({
        next: () => {
          console.log('Prodotto eliminato con successo');
          alert('Prodotto eliminato con successo');
          this.loadProducts();
        },
        error: (err) => {
          console.error('Errore eliminazione prodotto:', err.message || err);
          alert("Errore durante l'eliminazione del prodotto");
        }
      });
    }
  }

  resetProductForm(): Prodotto {
    return {
      id: 0,
      nome: '',
      marca: '',
      colore: '#000000',
      prezzo: 0,
      descrizione: '',
      scontato: false,
      percentualeSconto: 0,
      urlImage: '',
      idCategoria: 1
    };
  }

  loadUsers(): void {
    this.loadingAdmin = true;
    const token = localStorage.getItem('token');
    console.log('🔑 TOKEN INVIATO:', token);

    this.userService.getCustomers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: (err) => {
        console.error('❌ Errore caricamento utenti:', err);
        this.error = 'Errore caricamento utenti';
      },
      complete: () => {
        this.loadingAdmin = false;
      }
    });
  }

  bannaUtente(id: number | undefined): void {
    if (!confirm('Sei sicuro di voler bannare questo utente?')) return;

    this.userService.deactivateUser(id).subscribe({
      next: () => {
        this.users = this.users.filter((u) => u.id !== id);
      },
      error: (err) => {
        console.error('Errore bannando utente:', err);
      }
    });
  }

  mostraRecensioni(userId: number | undefined): void {
    // @ts-ignore
    if (this.recensioniUtente[userId]) {
      // @ts-ignore
      delete this.recensioniUtente[userId];
      return;
    }
  }

  removeAddress(addressId: number): void {
    if (!confirm('Sei sicuro di voler rimuovere questo indirizzo?')) return;

    this.indirizzoService.disattivaIndirizzo(addressId).subscribe({
      next: () => {
        this.successMessage = 'Indirizzo rimosso con successo';
        this.indirizzi = this.indirizzi.filter((addr) => addr.id !== addressId);
        setTimeout(() => (this.successMessage = null), 3000);
      },
      error: () => {
        this.errorMessage = "Errore durante la rimozione dell'indirizzo";
        setTimeout(() => (this.errorMessage = null), 3000);
      }
    });
  }

  removePaymentMethod(methodId: number): void {
    if (!confirm('Sei sicuro di voler rimuovere questo metodo di pagamento?'))
      return;

    this.metodoPagamentoService.disattivaMetodoPagamento(methodId).subscribe({
      next: () => {
        this.successMessage = 'Metodo di pagamento rimosso con successo';
        this.metodiPagamento = this.metodiPagamento.filter(
          (method) => method.id !== methodId
        );
        setTimeout(() => (this.successMessage = null), 3000);
      },
      error: () => {
        this.errorMessage = 'Errore durante la rimozione del metodo di pagamento';
        setTimeout(() => (this.errorMessage = null), 3000);
      }
    });
  }

  getUltime4Cifre(carta: string): string {
    return carta?.slice(-4);
  }
}
