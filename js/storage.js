/**
 * ============================================================
 * storage.js — Gestion du localStorage et chargement du JSON
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Charger les données de départ depuis data/initial-data.json.
 * - Lire et écrire les données dans le localStorage du navigateur.
 * - Initialiser les données au premier lancement.
 * - Réinitialiser les données avec le JSON d'origine.
 *
 * IMPORTANT : fetch() a besoin d'un serveur HTTP (Live Server).
 * Ouvrir les pages avec file:// empêche le chargement du JSON.
 */

// Noms des six entités (listes de données) stockées dans le localStorage.
// Ces noms sont identiques aux clés du fichier data/initial-data.json.
const NOMS_ENTITES = [
  'categories',
  'fournisseurs',
  'medicaments',
  'clients',
  'ventes',
  'users'
];

/**
 * RÔLE : Charge le fichier data/initial-data.json depuis le serveur.
 * @returns {Promise<Object|null>} Les données complètes, ou null en cas d'erreur.
 * CONCEPT UTILISÉ : fetch() + Promise + async/await + try/catch + response.json()
 */
async function chargerDonneesInitiales() {
  try {
    // fetch() envoie une requête HTTP vers le fichier JSON.
    // await attend la réponse du serveur avant de continuer.
    const reponse = await fetch('data/initial-data.json');

    // response.ok vaut false si le serveur renvoie une erreur (404, 500...).
    if (!reponse.ok) {
      throw new Error('Fichier introuvable (code ' + reponse.status + ')');
    }

    // json() transforme le texte JSON en objet JavaScript.
    // Un second await est nécessaire car la lecture prend du temps.
    const donnees = await reponse.json();
    return donnees;

  } catch (erreur) {
    // Le catch évite que toute l'application plante.
    console.error('Erreur de chargement des données initiales :', erreur);
    return null;
  }
}

/**
 * RÔLE : Récupère la liste d'une entité depuis le localStorage.
 * @param {string} nomEntite - Nom de la clé, par exemple 'medicaments'.
 * @returns {Array} La liste trouvée, ou un tableau vide si absente ou illisible.
 * CONCEPT UTILISÉ : localStorage.getItem() + JSON.parse() + try/catch
 */
function toutRecuperer(nomEntite) {
  // getItem() renvoie null quand la clé n'existe pas encore.
  const texteJson = localStorage.getItem(nomEntite);

  if (texteJson === null) {
    return [];
  }

  try {
    const donnees = JSON.parse(texteJson);

    // Sécurité : une entité doit toujours être un tableau.
    if (!Array.isArray(donnees)) {
      console.warn('La clé "' + nomEntite + '" ne contient pas un tableau.');
      return [];
    }

    return donnees;

  } catch (erreur) {
    // Le JSON stocké est peut-être corrompu : on renvoie une liste vide.
    console.error('Données illisibles dans "' + nomEntite + '" :', erreur);
    return [];
  }
}

/**
 * RÔLE : Sauvegarde une liste de données dans le localStorage.
 * @param {string} nomEntite - Nom de la clé, par exemple 'clients'.
 * @param {Array} donnees - Liste complète à enregistrer.
 * @returns {boolean} true si la sauvegarde a réussi, sinon false.
 * CONCEPT UTILISÉ : JSON.stringify() + localStorage.setItem() + try/catch
 */
function sauvegarder(nomEntite, donnees) {
  try {
    // localStorage ne stocke que du texte :
    // JSON.stringify() transforme le tableau en texte JSON.
    localStorage.setItem(nomEntite, JSON.stringify(donnees));
    return true;

  } catch (erreur) {
    // Erreur possible : quota de stockage dépassé ou navigation privée.
    console.error('Sauvegarde impossible pour "' + nomEntite + '" :', erreur);
    return false;
  }
}

/**
 * RÔLE : Remplit le localStorage avec le JSON si au moins une entité manque.
 * @returns {Promise<boolean>} true si des données ont été chargées, sinon false.
 * CONCEPT UTILISÉ : some() + arrow function + async/await + forEach()
 */
async function initialiserSiVide() {
  // some() renvoie true dès qu'une seule clé est absente.
  const ilManqueUneEntite = NOMS_ENTITES.some((nomEntite) => {
    return localStorage.getItem(nomEntite) === null;
  });

  if (!ilManqueUneEntite) {
    return false;
  }

  const donneesInitiales = await chargerDonneesInitiales();

  if (donneesInitiales === null) {
    return false;
  }

  // On ne remplit que les clés absentes :
  // cela évite d'écraser les modifications faites par l'utilisateur.
  NOMS_ENTITES.forEach(function (nomEntite) {
    const liste = donneesInitiales[nomEntite];

    if (localStorage.getItem(nomEntite) === null && Array.isArray(liste)) {
      sauvegarder(nomEntite, liste);
    }
  });

  return true;
}

/**
 * RÔLE : Supprime les données métier et recharge le JSON d'origine.
 * @returns {Promise<boolean>} true si la réinitialisation a réussi, sinon false.
 * CONCEPT UTILISÉ : localStorage.removeItem() + forEach() + async/await
 */
async function reinitialiserDonnees() {
  // On charge d'abord le JSON : si le fetch échoue, on ne supprime rien
  // et les anciennes données restent intactes.
  const donneesInitiales = await chargerDonneesInitiales();

  if (donneesInitiales === null) {
    return false;
  }

  NOMS_ENTITES.forEach(function (nomEntite) {
    localStorage.removeItem(nomEntite);
i
    const liste = donneesInitiales[nomEntite];
    if (Array.isArray(liste)) {
      sauvegarder(nomEntite, liste);
    }
  });

  // Remarque : la session (currentUser) et la langue ne font pas partie
  // de NOMS_ENTITES, elles ne sont donc pas effacées.
  return true;
}

// L'initialisation n'est pas automatique : chaque page appellera
// "await initialiserSiVide();" avant d'afficher ses données.
