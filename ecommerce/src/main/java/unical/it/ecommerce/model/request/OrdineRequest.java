package unical.it.ecommerce.model.request;

import unical.it.ecommerce.model.DettagliOrdine;

import java.util.List;

public class OrdineRequest {
    private int userId;
    private int idMetodoPagamento;
    private List<DettagliOrdine> articoliCarrello;

    public OrdineRequest() {}

    public OrdineRequest(int userId, int idMetodoPagamento, List<DettagliOrdine> articoliCarrello) {
        this.userId = userId;
        this.idMetodoPagamento = idMetodoPagamento;
        this.articoliCarrello = articoliCarrello;
    }

    public int getUserId() {
        return userId;
    }

    public int getIdMetodoPagamento() {
        return idMetodoPagamento;
    }

    public List<DettagliOrdine> getArticoliCarrello() {
        return articoliCarrello;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public void setIdMetodoPagamento(int idMetodoPagamento) {
        this.idMetodoPagamento = idMetodoPagamento;
    }

    public void setArticoliCarrello(List<DettagliOrdine> articoliCarrello) {
        this.articoliCarrello = articoliCarrello;
    }
}
