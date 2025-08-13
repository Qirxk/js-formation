class GestionnaireInventaire {
  constructor() {
    this.produits = {};
    this.historique = [];
  }
  
  ajouterProduit(id, nom, prix, quantite, categorie) {
    if (this.produits[id]){
      return console.log("Produit déjà existant") 
    }
    this.produits[id] = {
      nom: nom,
      prix: prix,
      quantite: quantite,
      categorie: categorie,
      vendu: 0
    }

    this.historique.push({
      action: "ajout",
      id: id, 
      quantite: quantite,
      date: new Date()
    })
  }
  
  vendreArticle(id, quantite) {
    if(!this.produits[id]){
      return console.log("Produit introuvable")
    }

    if(quantite <= 0){
      return console.log("La quantité doit etre positive")
    }

    if(this.produits[id].quantite < quantite){
      return console.log("Stock insuffisant")
    }

    this.produits[id].quantite = this.produits[id].quantite - quantite
    this.produits[id].vendu = this.produits[id].vendu + quantite
    const montantTotal = this.produits[id].prix * quantite

    this.historique.push({
      action: "vente",
      id: id,
      montantTotal: montantTotal,
      quantite: quantite,
      date: new Date()
    });
  }
  
  reapprovisionner(id, quantite) {
    if(!this.produits[id]){
      return console.log("Produit introuvable")
    }

    if(quantite <= 0){
      return console.log("La quantité doit être positive")
    }

    this.produits[id].quantite = this.produits[id].quantite + quantite
    this.historique.push({
      action: "réapprovisionnement",
      id: id,
      quantite: quantite,
      date: new Date()
    });
  }
  
  obtenirRapport() {
    let totalStock = 0
    let produitLePlusVendu = this.produits[Object.keys(this.produits)[0]]
    let produitsEnRupture = []
    let ventesParCategorie = {}

    for(let key in this.produits) {
      let produit = this.produits[key]
      totalStock = totalStock + (produit.prix * produit.quantite)
      if (produit.vendu > produitLePlusVendu.vendu){
        produitLePlusVendu = produit
      }

      if (produit.quantite === 0){
        produitsEnRupture.push(produit)
      }

      if (!ventesParCategorie[produit.categorie]) {
        ventesParCategorie[produit.categorie] = 0;
      }
      ventesParCategorie[produit.categorie] += produit.vendu;
    }

    return {
      totalStock: totalStock,
      produitLePlusVendu: produitLePlusVendu,
      produitsEnRupture: produitsEnRupture,
      ventesParCategorie: ventesParCategorie
    }
  }
}

const inventaire = new GestionnaireInventaire();
inventaire.ajouterProduit(1, "Laptop", 1200, 10, "Electronique");
inventaire.ajouterProduit(2, "Souris", 25, 50, "Accessoires");

inventaire.vendreArticle(1, 3); // Vend 3 laptops
inventaire.reapprovisionner(2, 20); // Ajoute 20 souris au stock
console.log(inventaire.produits);
console.log(inventaire.obtenirRapport());