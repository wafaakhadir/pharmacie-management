/**
 * ============================================================
 * ventes-pdf.js — Facture PDF d'une vente
 * ============================================================
 * RÔLE : générer et télécharger la facture de la vente affichée dans
 * la modale de détails, avec la bibliothèque jsPDF.
 *
 * La facture est toujours rédigée en français : les polices standard
 * de jsPDF ne gèrent pas les caractères arabes.
 *
 * CONCEPT UTILISÉ : jsPDF (doc.text, doc.line, doc.save) + forEach()
 */

/**
 * RÔLE : Génère la facture PDF de la vente affichée dans les détails.
 * @returns {void}
 * CONCEPT UTILISÉ : jsPDF + données liées (client, médicaments, articles)
 */
function exporterFacturePDF() {
  const vente = ventes.find(function (element) { return element.id === idDetails; });
  if (vente === undefined) return;

  // Si le CDN n'a pas répondu, window.jspdf n'existe pas.
  if (typeof window.jspdf === 'undefined') {
    afficherToast('error', t('pdf_indisponible'));
    return;
  }

  const doc = new window.jspdf.jsPDF();
  const client = trouverClient(vente.clientId);

  // --- En-tête de la facture ---
  doc.setFontSize(20);
  doc.setTextColor(22, 163, 74);
  doc.text('PharmaCare', 14, 20);
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text('Facture', 14, 28);

  // --- Informations de la vente ---
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text('N° de vente : ' + vente.id, 14, 42);
  doc.text('Date : ' + formaterDate(vente.date), 14, 49);
  doc.text('Client : ' + (client ? client.nom : vente.clientId), 14, 56);
  doc.text('Paiement : ' + libellePaiement(vente.modePaiement), 14, 63);

  // --- En-tête du tableau des articles (colonnes alignées à droite) ---
  let ordonnee = 76;
  doc.setFont('helvetica', 'bold');
  doc.text('Médicament', 14, ordonnee);
  doc.text('Qté', 118, ordonnee);
  doc.text('Prix unitaire', 172, ordonnee, { align: 'right' });
  doc.text('Sous-total', 196, ordonnee, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.line(14, ordonnee + 3, 196, ordonnee + 3);
  ordonnee += 10;

  // --- Une ligne par article vendu (nom retrouvé via medicamentId) ---
  vente.articles.forEach(function (article) {
    const medicament = trouverMedicament(article.medicamentId);
    doc.text(medicament ? medicament.nom : article.medicamentId, 14, ordonnee);
    doc.text(String(article.quantite), 118, ordonnee);
    doc.text(formaterPrix(article.prixUnitaire), 172, ordonnee, { align: 'right' });
    doc.text(formaterPrix(article.sousTotal), 196, ordonnee, { align: 'right' });
    ordonnee += 8;
  });

  // --- Total et pied de page ---
  doc.line(14, ordonnee - 2, 196, ordonnee - 2);
  ordonnee += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Total : ' + formaterPrix(vente.total), 196, ordonnee, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Merci de votre confiance — PharmaCare', 14, ordonnee + 24);

  doc.save('facture-' + vente.id + '.pdf');
  afficherToast('success', t('facture_exportee'));
}
