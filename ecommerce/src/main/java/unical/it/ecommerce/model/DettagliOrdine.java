package unical.it.ecommerce.model;

public class DettagliOrdine {
    public int id;
    public int idOrdine;
    public int idProdotto;
    public int quantita;

    public DettagliOrdine(int id, int idOrdine, int idProdotto, int quantita) {
        this.id = id;
        this.idOrdine = idOrdine;
        this.idProdotto = idProdotto;
        this.quantita = quantita;
    }

    public int getId() {
        return id;
    }

    public int getIdOrdine() {
        return idOrdine;
    }

    public int getIdProdotto() {
        return idProdotto;
    }

    public int getQuantita() {
        return quantita;
    }
}
