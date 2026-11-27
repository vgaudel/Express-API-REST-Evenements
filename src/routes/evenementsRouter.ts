// =============================================================================
// ROUTES DES ÉVÈNEMENTS : /evenements/...
// =============================================================================
// Lecture (GET)                    : publique.
// Écriture (POST / PUT / DELETE)   : token JWT obligatoire.
//
//   GET    /evenements                          liste complète
//   GET    /evenements/organisateurs            e-mails des organisateurs (sans doublon)
//   GET    /evenements/organisateur/:email      évènements d'un organisateur
//   GET    /evenements/titre/:titre             un évènement par son titre
//   GET    /evenements/exists/:titre            true / false
//   GET    /evenements/count/total              nombre d'évènements
//   GET    /evenements/:id                      un évènement par son id
//   POST   /evenements                          création          (token)
//   PUT    /evenements/:id                      modification      (token)
//   DELETE /evenements/titre/:titre             suppression/titre (token)
//   DELETE /evenements/:id                      suppression/id    (token)
//
// ⚠️ L'ORDRE DES ROUTES COMPTE !
// Express teste les routes de haut en bas et s'arrête à la première qui
// correspond. "/:id" accepte N'IMPORTE QUELLE valeur : si elle était déclarée
// avant "/organisateurs", une requête GET /evenements/organisateurs serait
// interprétée comme « l'évènement dont l'id vaut 'organisateurs' » !
// => Les routes « fixes » d'abord, la route générique "/:id" en dernier.
// =============================================================================

import express from "express";
import { Evenement } from "../data/evenement";
import { evenementListManager } from "../data/evenementList";
import { authenticateJWT } from "../middleware/authenticateJWT";
import { isEmail, isIsoDate, isNonEmptyString } from "../utils";

export const evenementsRouter = express.Router();

// -----------------------------------------------------------------------------
// Fonction utilitaire : valide le corps d'une requête POST / PUT.
// Renvoie un message d'erreur, ou null si tout est correct.
// On ne fait JAMAIS confiance au client : il peut envoyer n'importe quoi
// (champ manquant, mauvais type, date invalide…), même si le formulaire
// Angular est censé l'en empêcher. La validation côté serveur est OBLIGATOIRE.
// -----------------------------------------------------------------------------
function validerEvenement(body: any): string | null {
  if (!isNonEmptyString(body?.titre)) {
    return "Le champ 'titre' est obligatoire";
  }
  if (!isIsoDate(body?.date)) {
    return "Le champ 'date' doit être une date au format AAAA-MM-JJ ou AAAA-MM-JJTHH:mm";
  }
  if (!isEmail(body?.email_organisateur)) {
    return "Le champ 'email_organisateur' doit être une adresse e-mail valide";
  }
  return null;
}

// =============================================================================
// LECTURE (publique)
// =============================================================================

// GET /evenements : tous les évènements.
// `res.json(...)` convertit l'objet en JSON et l'envoie (statut 200 par défaut).
evenementsRouter.get("/", (req, res) => {
  res.json(evenementListManager.getAllEvenements());
});

// GET /evenements/organisateurs : liste des e-mails d'organisateurs, sans doublon.
evenementsRouter.get("/organisateurs", (req, res) => {
  res.json(evenementListManager.getOrganisateurs());
});

// GET /evenements/organisateur/:email
// Le « : » indique un PARAMÈTRE de route : sa valeur est lue dans req.params.
// Ex. : GET /evenements/organisateur/meetup@exemple.fr → req.params.email = "meetup@exemple.fr"
evenementsRouter.get("/organisateur/:email", (req, res) => {
  const email = req.params.email;
  // Pas de 404 ici : une liste vide est une réponse valide (« aucun évènement »).
  res.json(evenementListManager.getEvenementsByOrganisateur(email));
});

// GET /evenements/titre/:titre
// Express décode automatiquement l'URL : "Meetup%20Node.js" devient "Meetup Node.js".
evenementsRouter.get("/titre/:titre", (req, res) => {
  const evenement = evenementListManager.getEvenementByTitre(req.params.titre);
  if (!evenement) {
    // 404 = « Not Found » : la ressource demandée n'existe pas.
    return res.status(404).json({ message: "Évènement non trouvé" });
  }
  res.json(evenement);
});

// GET /evenements/exists/:titre → true ou false
// Pratique côté Angular pour un « validateur asynchrone » de formulaire
// (vérifier qu'un titre est libre pendant la saisie).
evenementsRouter.get("/exists/:titre", (req, res) => {
  res.json(evenementListManager.evenementExists(req.params.titre));
});

// GET /evenements/count/total → un nombre
evenementsRouter.get("/count/total", (req, res) => {
  res.json(evenementListManager.getTotalEvenements());
});

// GET /evenements/:id — route GÉNÉRIQUE : déclarée APRÈS les routes fixes (voir en-tête).
evenementsRouter.get("/:id", (req, res) => {
  const evenement = evenementListManager.getEvenementById(req.params.id);
  if (!evenement) {
    return res.status(404).json({ message: "Évènement non trouvé" });
  }
  res.json(evenement);
});

// =============================================================================
// ÉCRITURE (protégée par token JWT)
// =============================================================================
// `authenticateJWT` est inséré entre le chemin et le handler : si le token est
// absent ou invalide, il répond 401 et le handler n'est jamais exécuté.

// POST /evenements : création.
// Le corps de la requête (JSON) est disponible dans req.body grâce à
// `express.json()` (voir server.ts).
evenementsRouter.post("/", (req, res) => {
  const erreur = validerEvenement(req.body);
  if (erreur) {
    return res.status(400).json({ message: erreur });
  }

  // On construit l'objet NOUS-MÊMES, champ par champ, plutôt que de stocker
  // req.body tel quel : ainsi, un champ inattendu envoyé par le client
  // (ex. "id" ou "admin": true) est tout simplement ignoré.
  // L'id est laissé vide : c'est EvenementList qui le génère.
  const evenement = new Evenement(
    "",
    req.body.titre.trim(),
    req.body.date,
    req.body.email_organisateur
  );

  const cree = evenementListManager.addEvenement(evenement);
  if (!cree) {
    return res.status(409).json({ message: "Un évènement avec ce titre existe déjà" });
  }
  // 201 = « Created ». On renvoie l'objet créé : le client découvre ainsi l'id généré.
  res.status(201).json(evenement);
});

// PUT /evenements/:id : modification (remplacement complet de l'évènement).
evenementsRouter.put("/:id", authenticateJWT, (req, res) => {
  const id = req.params.id;

  const erreur = validerEvenement(req.body);
  if (erreur) {
    return res.status(400).json({ message: erreur });
  }

  // Le titre doit rester unique : on refuse s'il appartient à UN AUTRE évènement.
  const memeTitre = evenementListManager.getEvenementByTitre(req.body.titre.trim());
  if (memeTitre && memeTitre.id !== id) {
    return res.status(409).json({ message: "Un autre évènement porte déjà ce titre" });
  }

  const evenementModifie = new Evenement(
    id,
    req.body.titre.trim(),
    req.body.date,
    req.body.email_organisateur
  );

  const modifie = evenementListManager.updateEvenement(id, evenementModifie);
  if (!modifie) {
    return res.status(404).json({ message: "Évènement non trouvé" });
  }
  res.json(evenementModifie);
});

// DELETE /evenements/titre/:titre — déclarée AVANT "/:id" (même raison que pour GET).
evenementsRouter.delete("/titre/:titre", authenticateJWT, (req, res) => {
  const titre = req.params.titre;
  const supprime = evenementListManager.deleteEvenementByTitre(titre);
  if (!supprime) {
    return res.status(404).json({ message: "Évènement non trouvé" });
  }
  res.json({ message: `Évènement "${titre}" supprimé` });
});

// DELETE /evenements/:id
evenementsRouter.delete("/:id", authenticateJWT, (req, res) => {
  const id = req.params.id;
  const supprime = evenementListManager.deleteEvenement(id);
  if (!supprime) {
    return res.status(404).json({ message: "Évènement non trouvé" });
  }
  res.json({ message: `Évènement avec id ${id} supprimé` });
});
