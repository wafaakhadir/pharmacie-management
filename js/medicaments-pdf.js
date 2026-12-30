/**
 * ============================================================
 * medicaments-pdf.js — Fiche PDF d'un médicament
 * ============================================================
 * RÔLE : générer et télécharger la fiche du médicament affiché
 * dans la modale de détails, avec la bibliothèque jsPDF.
 *
 * La fiche est toujours rédigée en français : les polices standard
 * de jsPDF ne gèrent pas les caractères arabes.
 *
 * CONCEPT UTILISÉ : jsPDF (doc.text, doc.setFont, doc.save)
 */

/**
 * RÔLE : Génère la fiche PDF du médicament affiché dans les détails.
 * @returns {void}
 * CONCEPT UTILISÉ : jsPDF + doc.text() + doc.save()
 */
function exporterFichePDF() {
  const medicament = medicaments.find(function (element) {
    return element.id === idDetails;
  });

  if (medicament === undefined) {
    return;
  }

  // Si le CDN n'a pas répondu, window.jspdf n'existe pas.
  if (typeof window.jspdf === 'undefined') {
    afficherToast('error', t('pdf_indisponible'));
    return;
  }

  const categorie = trouverCategorie(medicament.categorieId);
  const fournisseur = trouverFournisseur(medicament.fournisseurId);
  const doc = new window.jspdf.jsPDF();

  doc.setFontSize(20);
  doc.setTextColor(22, 163, 74);
  doc.text('PharmaCare', 14, 20);

  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text('Fiche médicament', 14, 28);

  const lignes = [
    ['ID', medicament.id],
    ['Nom', medicament.nom],
    ['DCI', medicament.dci],
    ['Catégorie', categorie ? categorie.nom : medicament.categorieId],
    ['Fournisseur', fournisseur ? fournisseur.raisonSociale : medicament.fournisseurId],
    ['Prix', formaterPrix(medicament.prix)],
    ['Stock', medicament.stock + ' (seuil ' + medicament.seuilAlerte + ')'],
    ['Péremption', formaterDate(medicament.datePeremption)]
  ];

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  let ordonnee = 46;

  // Une ligne « Libellé : valeur » par information, tous les 9 mm.
  lignes.forEach(function (ligne) {
    doc.setFont('helvetica', 'bold');
    doc.text(ligne[0] + ' :', 14, ordonnee);
    doc.setFont('helvetica', 'normal');
    doc.text(String(ligne[1]), 58, ordonnee);
    ordonnee += 9;
  });

  doc.save('fiche-' + medicament.id + '.pdf');
  afficherToast('success', t('pdf_exporte'));
}
