// =============================================================================
// SERVICE D'AUTHENTIFICATION : mots de passe (bcrypt) + tokens (JWT)
// =============================================================================
// Un « service » regroupe la logique métier. Les routes restent ainsi courtes :
// elles lisent la requête, appellent le service, puis renvoient la réponse.
// =============================================================================

import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { IUser, JwtPayload, PublicUser } from "../data/user";
import { userListManager } from "../data/userList";

// La clé secrète SIGNE les tokens : quiconque la connaît peut fabriquer de faux
// tokens. Elle vient du fichier .env (jamais écrite dans le code, jamais commitée).
// S'il manque, on préfère que le serveur REFUSE de démarrer plutôt que
// d'utiliser une valeur par défaut connue de tous.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET manquant : copiez .env.example vers .env et renseignez-le.");
}

// Durée de vie des tokens ("1h" par défaut). Le `as` indique à TypeScript le
// type attendu par jwt.sign (process.env ne contient que des string).
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "1h") as SignOptions["expiresIn"];

// Nombre de « tours » de hachage bcrypt : plus c'est haut, plus c'est sûr… mais lent.
const SALT_ROUNDS = 10;

// Transforme un compte stocké en version renvoyable au client (sans le hash).
function toPublicUser(user: IUser): PublicUser {
  return { id: user.id, username: user.username, role: user.role };
}

// On exporte un simple objet regroupant les fonctions du service.
export const authService = {
  // Inscription : le mot de passe est haché, jamais stocké en clair.
  // Renvoie null si le nom d'utilisateur est déjà pris.
  // `async` + `await` : bcrypt.hash est une opération longue qui renvoie une Promise.
  async register(username: string, password: string): Promise<PublicUser | null> {
    if (userListManager.findByUsername(username)) {
      return null;
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    // Le rôle est TOUJOURS "user" : il ne doit jamais venir du client
    // (sinon n'importe qui pourrait s'inscrire en tant qu'admin).
    return toPublicUser(userListManager.add(username, passwordHash, "user"));
  },

  // Connexion : vérifie les identifiants, puis fabrique un token JWT.
  // Renvoie { token, user } ou null si les identifiants sont invalides.
  async login(username: string, password: string): Promise<{ token: string; user: PublicUser } | null> {
    const user = userListManager.findByUsername(username);

    // bcrypt.compare re-hache le mot de passe fourni et compare les deux hashs :
    // on ne « déchiffre » jamais un hash (c'est impossible, il est à sens unique).
    // « Utilisateur inconnu » et « mauvais mot de passe » donnent le MÊME résultat :
    // on ne veut pas révéler à un attaquant quels comptes existent.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return null;
    }

    const payload: JwtPayload = { sub: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return { token, user: toPublicUser(user) };
  },

  // Vérifie la signature ET la date d'expiration du token.
  // Lève une erreur (exception) si le token est invalide ou expiré.
  // `algorithms: ["HS256"]` : on impose l'algorithme attendu (bonne pratique).
  verifyToken(token: string): JwtPayload {
    return jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] }) as unknown as JwtPayload;
  },

  getUserById(id: string): PublicUser | null {
    const user = userListManager.findById(id);
    return user ? toPublicUser(user) : null;
  },
};

// Compte de démonstration, créé au démarrage, pour tester sans passer par
// /auth/register. À SUPPRIMER en production !
userListManager.add("admin", bcrypt.hashSync("admin123", SALT_ROUNDS), "admin");
