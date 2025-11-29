describe("Articulos", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it.only("Puedo crear un Articulo", () => {
    cy.contains("Informaciones").click();

    cy.contains("Nuevo Artículo").click();

    cy.get('input[name="title"]').type("Evento Universidad Arides");
    cy.get('[title="Publicar"]').click();
    cy.get("#categoria").click().contains("Informaciones").click();
    cy.get('input[name="created_by_alias"]').type('Jorge Prueba');
    cy.get('#editortiny_ifr').type('parrafo de preuba');

    cy.contains("Información Creada");
  });
});
