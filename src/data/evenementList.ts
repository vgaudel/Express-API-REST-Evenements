// =============================================================================
// « BASE DE DONNÉES » DES ÉVÈNEMENTS (en mémoire)
// =============================================================================
// Pour rester simple, les évènements sont stockés dans un simple tableau.
// Conséquence : toute modification (ajout, suppression...) est PERDUE au
// redémarrage du serveur, et l'on repart des données ci-dessous.
//
// Toute la manipulation des données est regroupée dans cette classe.
// Les routes (routes/evenementsRouter.ts) ne touchent JAMAIS directement au
// tableau : elles passent par les méthodes ci-dessous. Si demain on branche une
// vraie base de données, seul ce fichier devra changer.
// =============================================================================

import { Evenement } from './evenement';

export class EvenementList {
  // `private` : le tableau n'est pas accessible depuis l'extérieur de la classe.
  // 100 évènements de démonstration (assez pour tester la pagination et le tri côté Angular).
  private evenements: Evenement[] = [
    new Evenement('1', 'Atelier Angular débutant', '2026-12-03T09:00', 'formation@exemple.fr'),
    new Evenement('2', 'Meetup TypeScript', '2026-12-08T18:30', 'meetup@exemple.fr'),
    new Evenement('3', 'Conférence Web Performance', '2026-12-12T14:00', 'conference@exemple.fr'),
    new Evenement('4', 'Hackathon de Noël', '2026-12-19T10:00', 'meetup@exemple.fr'),
    new Evenement('5', 'Repas de fin d\'année', '2026-12-22T12:30', 'rh@exemple.fr'),
    new Evenement('6', 'Atelier RxJS', '2027-01-14T09:00', 'formation@exemple.fr'),
    new Evenement('7', 'Vœux de la direction', '2027-01-15T11:00', 'direction@exemple.fr'),
    new Evenement('8', 'Meetup Node.js', '2027-01-21T18:30', 'meetup@exemple.fr'),
    new Evenement('9', 'Atelier tests unitaires', '2027-02-04T09:00', 'formation@exemple.fr'),
    new Evenement('10', 'Conférence Accessibilité', '2027-02-11T14:00', 'conference@exemple.fr'),
    new Evenement('11', 'Journée portes ouvertes', '2027-03-06T10:00', 'direction@exemple.fr'),
    new Evenement('12', 'Atelier Angular avancé', '2027-03-18T09:00', 'formation@exemple.fr'),
    new Evenement('13', 'Atelier cuisine entre collègues', '2027-03-22T12:30', 'meetup@exemple.fr'),
    new Evenement('14', 'Soirée de lancement Angular 23', '2027-03-25T19:00', 'direction@exemple.fr'),
    new Evenement('15', 'Atelier Clean code', '2027-03-29T10:00', 'formation@exemple.fr'),
    new Evenement('16', 'Conférence Écoconception logicielle', '2027-04-01T18:30', 'conference@exemple.fr'),
    new Evenement('17', 'Atelier Tests end-to-end', '2027-04-05T18:30', 'formation@exemple.fr'),
    new Evenement('18', 'Démo produit', '2027-04-08T17:00', 'communication@exemple.fr'),
    new Evenement('19', 'Webinaire GraphQL en pratique', '2027-04-11T14:00', 'webinaire@exemple.fr'),
    new Evenement('20', 'Atelier Performance web', '2027-04-15T18:30', 'formation@exemple.fr'),
    new Evenement('21', 'Soirée jeux de société', '2027-04-18T14:00', 'communication@exemple.fr'),
    new Evenement('22', 'Meetup Front-end Bordeaux', '2027-04-22T10:00', 'meetup@exemple.fr'),
    new Evenement('23', 'Formation Scrum Master', '2027-04-25T10:00', 'formation@exemple.fr'),
    new Evenement('24', 'Webinaire Nouveautés Angular', '2027-04-28T10:00', 'webinaire@exemple.fr'),
    new Evenement('25', 'Webinaire Signals vs RxJS', '2027-05-02T12:30', 'webinaire@exemple.fr'),
    new Evenement('26', 'Conférence Architecture micro-frontends', '2027-05-05T14:00', 'conference@exemple.fr'),
    new Evenement('27', 'Journée cohésion d\'équipe', '2027-05-09T17:00', 'meetup@exemple.fr'),
    new Evenement('28', 'Meetup Women in Tech', '2027-05-12T09:00', 'meetup@exemple.fr'),
    new Evenement('29', 'Comité de pilotage', '2027-05-15T12:30', 'asso@exemple.fr'),
    new Evenement('30', 'Assemblée générale', '2027-05-19T12:30', 'communication@exemple.fr'),
    new Evenement('31', 'Barcamp', '2027-05-22T09:00', 'direction@exemple.fr'),
    new Evenement('32', 'Webinaire Bonnes pratiques REST', '2027-05-26T17:00', 'webinaire@exemple.fr'),
    new Evenement('33', 'Formation Prise de parole en public', '2027-05-29T12:30', 'formation@exemple.fr'),
    new Evenement('34', 'Hackathon d\'été', '2027-06-01T12:30', 'rh@exemple.fr'),
    new Evenement('35', 'Meetup Open Source', '2027-06-05T19:00', 'meetup@exemple.fr'),
    new Evenement('36', 'Atelier Sécurité des API', '2027-06-08T09:30', 'formation@exemple.fr'),
    new Evenement('37', 'Atelier TypeScript avancé', '2027-06-12T12:30', 'formation@exemple.fr'),
    new Evenement('38', 'Atelier SQL pour débutants', '2027-06-15T10:00', 'formation@exemple.fr'),
    new Evenement('39', 'Formation Gestion de projet', '2027-06-18T12:30', 'formation@exemple.fr'),
    new Evenement('40', 'Meetup Cloud natif', '2027-06-22T09:30', 'meetup@exemple.fr'),
    new Evenement('41', 'Atelier Revue de code', '2027-06-25T10:00', 'formation@exemple.fr'),
    new Evenement('42', 'Pique-nique d\'été', '2027-06-29T17:00', 'rh@exemple.fr'),
    new Evenement('43', 'Meetup JavaScript Lyon', '2027-07-02T19:00', 'meetup@exemple.fr'),
    new Evenement('44', 'Séminaire annuel', '2027-07-05T09:00', 'asso@exemple.fr'),
    new Evenement('45', 'Conférence Intelligence artificielle et éthique', '2027-07-09T12:30', 'conference@exemple.fr'),
    new Evenement('46', 'Atelier RxJS avancé', '2027-07-12T18:30', 'formation@exemple.fr'),
    new Evenement('47', 'Atelier Figma pour développeurs', '2027-07-16T14:00', 'formation@exemple.fr'),
    new Evenement('48', 'Conférence Monorepos et Nx', '2027-07-19T09:30', 'conference@exemple.fr'),
    new Evenement('49', 'Conférence Télétravail et productivité', '2027-07-22T12:30', 'rh@exemple.fr'),
    new Evenement('50', 'Cérémonie des trophées', '2027-07-26T09:30', 'rh@exemple.fr'),
    new Evenement('51', 'Formation Angular initiation', '2027-07-29T18:30', 'formation@exemple.fr'),
    new Evenement('52', 'Formation Angular perfectionnement', '2027-08-02T12:30', 'formation@exemple.fr'),
    new Evenement('53', 'Atelier CSS Grid et Flexbox', '2027-08-05T09:00', 'formation@exemple.fr'),
    new Evenement('54', 'Visite d\'entreprise', '2027-08-08T14:00', 'direction@exemple.fr'),
    new Evenement('55', 'Atelier Angular Material', '2027-08-12T10:00', 'formation@exemple.fr'),
    new Evenement('56', 'Rencontre clients', '2027-08-15T10:00', 'communication@exemple.fr'),
    new Evenement('57', 'Forum des métiers', '2027-08-19T12:30', 'rh@exemple.fr'),
    new Evenement('58', 'Fête de la musique interne', '2027-08-22T10:00', 'direction@exemple.fr'),
    new Evenement('59', 'Atelier PWA avec Angular', '2027-08-25T14:00', 'formation@exemple.fr'),
    new Evenement('60', 'Game jam', '2027-08-29T09:30', 'asso@exemple.fr'),
    new Evenement('61', 'Formation Premiers secours', '2027-09-01T10:00', 'asso@exemple.fr'),
    new Evenement('62', 'Journée du développement durable', '2027-09-05T19:00', 'meetup@exemple.fr'),
    new Evenement('63', 'Webinaire Migration vers les standalone components', '2027-09-08T09:30', 'webinaire@exemple.fr'),
    new Evenement('64', 'Meetup Agilité', '2027-09-11T17:00', 'meetup@exemple.fr'),
    new Evenement('65', 'Webinaire Sécurité des mots de passe', '2027-09-15T14:00', 'communication@exemple.fr'),
    new Evenement('66', 'Formation Vue.js initiation', '2027-09-18T18:30', 'formation@exemple.fr'),
    new Evenement('67', 'Afterwork de rentrée', '2027-09-22T09:30', 'rh@exemple.fr'),
    new Evenement('68', 'Atelier Formulaires réactifs', '2027-09-25T10:00', 'formation@exemple.fr'),
    new Evenement('69', 'Atelier Angular Router', '2027-09-28T09:30', 'asso@exemple.fr'),
    new Evenement('70', 'Coding dojo', '2027-10-02T10:00', 'communication@exemple.fr'),
    new Evenement('71', 'Meetup Data et IA', '2027-10-05T09:30', 'meetup@exemple.fr'),
    new Evenement('72', 'Salon de l\'emploi tech', '2027-10-09T19:00', 'direction@exemple.fr'),
    new Evenement('73', 'Meetup Product Management', '2027-10-12T17:00', 'meetup@exemple.fr'),
    new Evenement('74', 'Formation Management d\'équipe', '2027-10-15T14:00', 'formation@exemple.fr'),
    new Evenement('75', 'Lancement de la nouvelle offre', '2027-10-19T14:00', 'asso@exemple.fr'),
    new Evenement('76', 'Conférence Sécurité applicative', '2027-10-22T12:30', 'conference@exemple.fr'),
    new Evenement('77', 'Atelier Accessibilité web', '2027-10-26T10:00', 'formation@exemple.fr'),
    new Evenement('78', 'Formation React initiation', '2027-10-29T10:00', 'formation@exemple.fr'),
    new Evenement('79', 'Tournoi de baby-foot', '2027-11-01T12:30', 'communication@exemple.fr'),
    new Evenement('80', 'Conférence Observabilité', '2027-11-05T12:30', 'conference@exemple.fr'),
    new Evenement('81', 'Petit-déjeuner des nouveaux arrivants', '2027-11-08T12:30', 'direction@exemple.fr'),
    new Evenement('82', 'Atelier Git pour les équipes', '2027-11-12T10:00', 'formation@exemple.fr'),
    new Evenement('83', 'Remise des diplômes', '2027-11-15T10:00', 'rh@exemple.fr'),
    new Evenement('84', 'Atelier Design system', '2027-11-18T09:00', 'formation@exemple.fr'),
    new Evenement('85', 'Hackathon de printemps', '2027-11-22T17:00', 'meetup@exemple.fr'),
    new Evenement('86', 'Atelier UX writing', '2027-11-25T12:30', 'formation@exemple.fr'),
    new Evenement('87', 'Conférence Avenir du Web', '2027-11-29T09:00', 'conference@exemple.fr'),
    new Evenement('88', 'Bilan semestriel', '2027-12-02T10:00', 'meetup@exemple.fr'),
    new Evenement('89', 'Course solidaire', '2027-12-05T14:00', 'asso@exemple.fr'),
    new Evenement('90', 'Atelier Docker pour développeurs', '2027-12-09T09:30', 'formation@exemple.fr'),
    new Evenement('91', 'Meetup Angular Paris', '2027-12-12T18:30', 'meetup@exemple.fr'),
    new Evenement('92', 'Webinaire Introduction à Kubernetes', '2027-12-16T19:00', 'webinaire@exemple.fr'),
    new Evenement('93', 'Webinaire Déploiement continu', '2027-12-19T19:00', 'webinaire@exemple.fr'),
    new Evenement('94', 'Meetup Rust', '2027-12-22T18:30', 'direction@exemple.fr'),
    new Evenement('95', 'Atelier Node.js et Express', '2027-12-26T09:30', 'formation@exemple.fr'),
    new Evenement('96', 'Conférence Green IT', '2027-12-29T14:00', 'conference@exemple.fr'),
    new Evenement('97', 'Meetup DevOps Nantes', '2028-01-02T09:30', 'meetup@exemple.fr'),
    new Evenement('98', 'Collecte de dons', '2028-01-05T18:30', 'meetup@exemple.fr'),
    new Evenement('99', 'Webinaire Tests unitaires avec Vitest', '2028-01-08T18:30', 'webinaire@exemple.fr'),
    new Evenement('100', 'Atelier Angular Signals', '2028-01-12T19:00', 'formation@exemple.fr'),
  ];

  // ---------------------------------------------------------------------------
  // LECTURE (le « R » de CRUD : Read)
  // ---------------------------------------------------------------------------

  // Renvoie tous les évènements.
  // `[...this.evenements]` crée une COPIE du tableau : l'appelant ne peut pas
  // modifier notre tableau interne par erreur (ajout/suppression d'éléments).
  getAllEvenements(): Evenement[] {
    return [...this.evenements];
  }

  // `find` renvoie le PREMIER élément qui satisfait la condition,
  // ou `undefined` s'il n'y en a aucun (d'où le type de retour).
  getEvenementById(id: string): Evenement | undefined {
    return this.evenements.find(evenement => evenement.id === id);
  }

  getEvenementByTitre(titre: string): Evenement | undefined {
    return this.evenements.find(evenement => evenement.titre === titre);
  }

  // `filter` renvoie TOUS les éléments qui satisfont la condition
  // (un tableau, éventuellement vide).
  getEvenementsByOrganisateur(email: string): Evenement[] {
    return this.evenements.filter(evenement => evenement.email_organisateur === email);
  }

  // Liste des organisateurs SANS doublons.
  // `map` extrait l'e-mail de chaque évènement, `Set` supprime les doublons,
  // puis `[...set]` reconvertit le Set en tableau.
  getOrganisateurs(): string[] {
    return [...new Set(this.evenements.map(evenement => evenement.email_organisateur))];
  }

  // `some` renvoie true dès qu'UN élément satisfait la condition.
  evenementExists(titre: string): boolean {
    return this.evenements.some(evenement => evenement.titre === titre);
  }

  getTotalEvenements(): number {
    return this.evenements.length;
  }

  // ---------------------------------------------------------------------------
  // CRÉATION (le « C » de CRUD : Create)
  // ---------------------------------------------------------------------------

  // Renvoie false si un évènement porte déjà ce titre (le titre est unique).
  addEvenement(evenement: Evenement): boolean {
    if (this.evenementExists(evenement.titre)) {
      return false;
    }
    // L'identifiant est généré ICI, par le serveur. On utilise l'horodatage
    // courant en millisecondes : simple et suffisant pour un exemple.
    // (En production, la base de données ou `crypto.randomUUID()` s'en charge.)
    evenement.id = Date.now().toString();
    this.evenements.push(evenement);
    return true;
  }

  // ---------------------------------------------------------------------------
  // MODIFICATION (le « U » de CRUD : Update)
  // ---------------------------------------------------------------------------

  // Remplace entièrement l'évènement d'identifiant `id`.
  // Renvoie false si l'évènement n'existe pas.
  updateEvenement(id: string, evenementModifie: Evenement): boolean {
    // `findIndex` renvoie la POSITION de l'élément, ou -1 s'il est absent.
    const index = this.evenements.findIndex(evenement => evenement.id === id);
    if (index === -1) {
      return false;
    }
    evenementModifie.id = id; // on conserve l'id d'origine, quoi qu'envoie le client
    this.evenements[index] = evenementModifie;
    return true;
  }

  // ---------------------------------------------------------------------------
  // SUPPRESSION (le « D » de CRUD : Delete)
  // ---------------------------------------------------------------------------

  deleteEvenement(id: string): boolean {
    const index = this.evenements.findIndex(evenement => evenement.id === id);
    if (index === -1) {
      return false;
    }
    // `splice(position, 1)` retire 1 élément à cette position.
    this.evenements.splice(index, 1);
    return true;
  }

  deleteEvenementByTitre(titre: string): boolean {
    const index = this.evenements.findIndex(evenement => evenement.titre === titre);
    if (index === -1) {
      return false;
    }
    this.evenements.splice(index, 1);
    return true;
  }
}

// On exporte UNE SEULE instance (patron « singleton ») : toutes les routes
// partagent ainsi le même tableau. Si chaque fichier faisait son propre
// `new EvenementList()`, chacun aurait sa propre copie des données !
export const evenementListManager = new EvenementList();
