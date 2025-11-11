package unical.it.ecommerce.model;

public class Categoria {
        public int id;
        public String nome;

        public Categoria(int id, String nome) {
            this.id = id;
            this.nome = nome;
        }

        public int getId() {
            return id;
        }

        public String getNome() {
            return nome;
        }

}

