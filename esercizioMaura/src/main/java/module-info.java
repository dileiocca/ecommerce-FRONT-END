module unical.it.eserciziomaura {
    requires javafx.controls;
    requires javafx.fxml;


    opens unical.it.eserciziomaura to javafx.fxml;
    exports unical.it.eserciziomaura;
}