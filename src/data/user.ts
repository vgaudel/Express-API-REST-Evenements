// =============================================================================
// TYPES LIÉS À L'AUTHENTIFICATION
// =============================================================================
// Fichier 100 % types : aucun code n'est exécuté, tout disparaît à la compilation.
// =============================================================================

// Type « union » : une variable de type Role ne peut valoir QUE "user" ou "admin".
// TypeScript refusera par exemple `const r: Role = "superadmin"`.
export type Role = "user" | "admin";

// Compte tel qu'il est STOCKÉ côté serveur.
// On ne stocke JAMAIS le mot de passe en clair : uniquement son hash bcrypt.
export interface IUser {
  id: string;
  username: string;
  passwordHash: string;
  role: Role;
}

// Vue « publique » d'un compte : ce que l'on peut renvoyer au client.
// `Omit<T, "champ">` est un type utilitaire : « T sans le champ indiqué ».
// Ici : un IUser SANS son passwordHash. Impossible ainsi de le renvoyer par erreur.
export type PublicUser = Omit<IUser, "passwordHash">;

// Contenu (« payload ») placé dans le token JWT.
// Le token est SIGNÉ mais PAS CHIFFRÉ : le client peut le lire, pas le modifier.
// => Ne jamais y mettre de secret (mot de passe, etc.).
export interface JwtPayload {
  sub: string; // « subject » : l'id de l'utilisateur (convention JWT)
  username: string;
  role: Role;
}
