/**
 * ============================================================
 * translations-connexion.js — Textes de la page de connexion
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Ajouter les clés de la page index.html (formulaire de connexion,
 *   comptes de démonstration, messages d'erreur) en FR / AR / EN.
 *
 * Ce fichier doit être chargé APRÈS translations.js et AVANT i18n.js.
 */

Object.assign(TRADUCTIONS.fr, {
  titre_onglet_connexion: 'Connexion — PharmaCare',
  connexion_titre: 'Connexion',
  connexion_sous_titre: 'Gestion de pharmacie',
  connexion_email: 'Adresse email',
  connexion_mot_de_passe: 'Mot de passe',
  connexion_placeholder_mdp: 'Votre mot de passe',
  se_connecter: 'Se connecter',
  connexion_en_cours: 'Connexion...',
  connexion_comptes_demo: 'Comptes de démonstration',
  connexion_admin_label: 'Admin',
  connexion_user_label: 'User',
  connexion_email_obligatoire: "L'email est obligatoire.",
  connexion_email_invalide: "Format d'email invalide (ex : admin@app.com).",
  connexion_mdp_obligatoire: 'Le mot de passe est obligatoire.',
  connexion_mdp_court: 'Le mot de passe doit contenir au moins 6 caractères.',
  connexion_identifiants_invalides: 'Email ou mot de passe incorrect.',
  connexion_erreur_generale: 'Une erreur est survenue. Réessaie.'
});

Object.assign(TRADUCTIONS.ar, {
  titre_onglet_connexion: 'تسجيل الدخول — PharmaCare',
  connexion_titre: 'تسجيل الدخول',
  connexion_sous_titre: 'إدارة الصيدلية',
  connexion_email: 'البريد الإلكتروني',
  connexion_mot_de_passe: 'كلمة المرور',
  connexion_placeholder_mdp: 'كلمة المرور',
  se_connecter: 'تسجيل الدخول',
  connexion_en_cours: 'جاري الاتصال...',
  connexion_comptes_demo: 'حسابات تجريبية',
  connexion_admin_label: 'مدير',
  connexion_user_label: 'مستخدم',
  connexion_email_obligatoire: 'البريد الإلكتروني مطلوب.',
  connexion_email_invalide: 'صيغة البريد الإلكتروني غير صالحة (مثال: admin@app.com).',
  connexion_mdp_obligatoire: 'كلمة المرور مطلوبة.',
  connexion_mdp_court: 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل.',
  connexion_identifiants_invalides: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  connexion_erreur_generale: 'حدث خطأ. يرجى إعادة المحاولة.'
});

Object.assign(TRADUCTIONS.en, {
  titre_onglet_connexion: 'Login — PharmaCare',
  connexion_titre: 'Login',
  connexion_sous_titre: 'Pharmacy management',
  connexion_email: 'Email address',
  connexion_mot_de_passe: 'Password',
  connexion_placeholder_mdp: 'Your password',
  se_connecter: 'Log in',
  connexion_en_cours: 'Logging in...',
  connexion_comptes_demo: 'Demo accounts',
  connexion_admin_label: 'Admin',
  connexion_user_label: 'User',
  connexion_email_obligatoire: 'Email is required.',
  connexion_email_invalide: 'Invalid email format (e.g. admin@app.com).',
  connexion_mdp_obligatoire: 'Password is required.',
  connexion_mdp_court: 'Password must contain at least 6 characters.',
  connexion_identifiants_invalides: 'Incorrect email or password.',
  connexion_erreur_generale: 'An error occurred. Please try again.'
});
