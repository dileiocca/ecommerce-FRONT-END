import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// ✅ INTERFACCIA PRODOTTO COMPLETA
export interface Prodotto {
  id: number;
  nome: string;
  marca: string;
  colore: string;
  prezzo: number;
  descrizione: string;
  scontato: boolean;
  percentualeSconto: number;
  urlImage: string;
  idCategoria: number;
  quantita_totale?: number;
  categoria?: string;
  immagine?: string;
}

export interface NuovoProdotto {
  nome: string;
  descrizione: string;
  prezzo: number;
  categoria: string;
  marca: string;
  immagine: string;
}

export interface Disponibilita {
  taglia: string;
  colore: string;
  quantita: number;
}

export interface DashboardStats {
  totaleProdotti: number;
  totaleVarianti: number;
  prodottiEsauriti: number;
  valoreTotale: number;
  categoriePopolari: { categoria: string; count: number }[];
  venditeMensili: number;
  ordiniPendenti: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProdottoService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ✅ Accetta qualsiasi payload
  addProduct(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/prodotti/complete`, payload);
  }

  getAllProducts(): Observable<Prodotto[]> {
    return this.http.get<Prodotto[]>(`${this.apiUrl}/prodotti`);
  }

  getProductById(id: number): Observable<Prodotto> {
    return this.http.get<Prodotto>(`${this.apiUrl}/prodotti/${id}`);
  }

  getProductsByCategory(categoria: string): Observable<Prodotto[]> {
    return this.http.get<Prodotto[]>(`${this.apiUrl}/prodotti/categoria/${categoria}`);
  }

  getRecentProducts(limit: number = 5): Observable<Prodotto[]> {
    return this.http.get<Prodotto[]>(`${this.apiUrl}/prodotti/recent?limit=${limit}`);
  }

  getLowStockProducts(threshold: number = 10): Observable<Prodotto[]> {
    return this.http.get<Prodotto[]>(`${this.apiUrl}/prodotti/low-stock?threshold=${threshold}`);
  }

  searchProducts(query: string): Observable<Prodotto[]> {
    return this.http.get<Prodotto[]>(`${this.apiUrl}/prodotti/search?q=${encodeURIComponent(query)}`);
  }

  // ✅ Supporta entrambi i formati
  updateProduct(prodotto: Prodotto): Observable<any>;
  updateProduct(id: number, prodotto: Partial<Prodotto>): Observable<any>;
  updateProduct(arg1: number | Prodotto, arg2?: Partial<Prodotto>): Observable<any> {
    if (typeof arg1 === 'number') {
      return this.http.put(`${this.apiUrl}/prodotti/${arg1}`, arg2);
    }
    return this.http.put(`${this.apiUrl}/prodotti/${arg1.id}`, arg1);
  }

  updateDisponibilita(prodottoId: number, disponibilita: Disponibilita[]): Observable<any> {
    return this.http.put(`${this.apiUrl}/prodotti/${prodottoId}/disponibilita`, {
      disponibilita
    });
  }

  updateVariantStock(
    prodottoId: number,
    taglia: string,
    colore: string,
    quantita: number
  ): Observable<any> {
    return this.http.patch(`${this.apiUrl}/prodotti/${prodottoId}/stock`, {
      taglia,
      colore,
      quantita
    });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/prodotti/${id}`);
  }

  deleteVariant(prodottoId: number, taglia: string, colore: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/prodotti/${prodottoId}/varianti?taglia=${taglia}&colore=${colore}`
    );
  }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/admin/stats`);
  }

  getTopSellingProducts(limit: number = 10): Observable<Prodotto[]> {
    return this.http.get<Prodotto[]>(`${this.apiUrl}/prodotti/top-selling?limit=${limit}`);
  }

  getCategoriesStats(): Observable<{ categoria: string; count: number }[]> {
    return this.http.get<any[]>(`${this.apiUrl}/prodotti/categories-stats`);
  }

  uploadImage(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<{ url: string }>(`${this.apiUrl}/upload/image`, formData);
  }

  bulkDeleteProducts(ids: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/prodotti/bulk-delete`, { ids });
  }

  bulkUpdatePrices(updates: { id: number; prezzo: number }[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/prodotti/bulk-update-prices`, { updates });
  }

  bulkChangeCategory(ids: number[], newCategory: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/prodotti/bulk-change-category`, {
      ids,
      categoria: newCategory
    });
  }

  exportToCSV(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/prodotti/export/csv`, {
      responseType: 'blob'
    });
  }

  exportToExcel(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/prodotti/export/excel`, {
      responseType: 'blob'
    });
  }

  isProductAvailable(prodotto: Prodotto): boolean {
    return (prodotto.quantita_totale || 0) > 0;
  }

  calculateProductValue(prodotto: Prodotto): number {
    return prodotto.prezzo * (prodotto.quantita_totale || 0);
  }

  getStockStatus(quantita: number): 'in-stock' | 'low-stock' | 'out-of-stock' {
    if (quantita === 0) return 'out-of-stock';
    if (quantita < 10) return 'low-stock';
    return 'in-stock';
  }
}
