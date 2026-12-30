/**
 * ============================================================
 * reinitialiser.js — Bouton « Réinitialiser les données »
 * ============================================================
 * RÔLE : brancher le bouton de la navbar (#bouton-reinitialiser) qui
 * remet les 6 entités métier aux données de data/initial-data.json,
 * après confirmation SweetAlert2. La session (currentUser) et la
 * langue choisie ne sont pas effacées.
 *
 * CONCEPT UTILISÉ : SweetAlert2 + async/await + reinitialiserDonnees()
 * (storage.js) + rechargement de la page.
 */

/** RÔLE : Demande confirmation, réinitialise les données puis recharge la page. */
async function confirmerReinitialisation() {
  const resultat = await Swal.fire({
    title: t('reinitialiser_titre'),
    text: t('reinitialiser_texte'),
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: t('reinitialiser_oui'),
    cancelButtonText: t('annuler'),
    confirmButtonColor:'#dc2626', 
    cancelButtonColor: '#64748b'
  });

  if (!resultat.isConfirmed) {
    return;
  }

  // reinitialiserDonnees() recharge d'abord le JSON : si le fetch échoue,
  // les données actuelles restent intactes.
  const reussie = await reinitialiserDonnees();
  if (!reussie) {
    Swal.fire({
      title: t('reinitialiser_titre'),
      text: t('reinitialiser_echec'),
      icon: 'error',
      confirmButtonText: t('fermer')
    });
    return;
  }

  afficherToast('success', t('reinitialiser_succes'));

  // On recharge la page pour repartir des données fraîchement réinitialisées.
  setTimeout(function () {
    window.location.reload();
  }, 1000);
}

/** RÔLE : Branche le bouton de réinitialisation s'il existe sur la page. */
function initialiserBoutonReinitialisation() {
  const bouton = document.getElementById('bouton-reinitialiser');

  if (bouton === null) {
    return;
  }

  bouton.addEventListener('click', confirmerReinitialisation);
}

document.addEventListener('DOMContentLoaded', initialiserBoutonReinitialisation);
