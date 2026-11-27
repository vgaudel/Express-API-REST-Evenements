// =============================================================================
// MODÈLE DE DONNÉES : un Évènement
// =============================================================================
// Ce fichier décrit la FORME d'un évènement. Il ne contient aucune logique.
//
// On y trouve deux choses complémentaires :
//   1. une INTERFACE (IEvenement) : un « contrat » purement TypeScript.
//      Elle disparaît à la compilation (elle n'existe pas en JavaScript).
//   2. une CLASSE (Evenement) : elle existe à l'exécution et permet de
//      fabriquer des objets avec `new Evenement(...)`.
//
// Côté Angular, vous écrirez très probablement la même interface pour typer
// les réponses de l'API : front et back partagent ainsi le même « contrat ».
// =============================================================================

export interface IEvenement {
  // Identifiant unique, généré par le serveur (jamais choisi par le client).
  id: string;

  // Titre de l'évènement. Il est UNIQUE : deux évènements ne peuvent pas
  // porter le même titre (c'est ce qui permet la route GET /evenements/titre/:titre).
  titre: string;

  // Date de l'évènement, au format ISO 8601 : "AAAA-MM-JJ" ou "AAAA-MM-JJTHH:mm".
  // Pourquoi une chaîne et pas un objet Date ?
  //   -> JSON ne connaît pas le type Date : une date voyage TOUJOURS sous forme
  //      de texte entre le front et le back. Le format ISO a l'avantage de se
  //      trier correctement par ordre alphabétique ("2026-01-05" < "2026-02-01")
  //      et d'être compris par `new Date(...)` en JavaScript et par le pipe
  //      `date` d'Angular.
  date: string;

  // Adresse e-mail de la personne qui organise l'évènement.
  // Le nom en snake_case (avec un « _ ») est volontaire : c'est le nom exact
  // de la propriété dans le JSON échangé avec le front.
  email_organisateur: string;
}

// La classe « implémente » l'interface : TypeScript vérifie qu'elle possède
// bien toutes les propriétés décrites dans IEvenement.
export class Evenement implements IEvenement {
  // Raccourci TypeScript : écrire `public` devant un paramètre du constructeur
  // déclare la propriété ET lui affecte la valeur reçue, en une seule ligne.
  // Les valeurs par défaut ('') permettent d'écrire simplement `new Evenement()`.
  constructor(
    public id: string = '',
    public titre: string = '',
    public date: string = '',
    public email_organisateur: string = ''
  ) {}
}
