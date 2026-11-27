// =============================================================================
// ROUTES D'AUTHENTIFICATION : /auth/...
// =============================================================================
//   POST /auth/register   inscription           (publique)
//   POST /auth/login      connexion → token JWT (publique)
//   GET  /auth/me         profil connecté       (PROTÉGÉE par token)
// =============================================================================

import express from "express";
import { authService } from "../services/authService";
import { authenticateJWT } from "../middleware/authenticateJWT";

// Un Router est un « mini-application » regroupant des routes liées.
// Il est monté sur le préfixe "/auth" dans server.ts.
export const authRouter = express.Router();

// POST /auth/register : inscription (publique)
// Les handlers sont `async` car le hachage du mot de passe est asynchrone.
// Express 5 transmet automatiquement à errorHandler les erreurs levées dans
// un handler async : pas besoin de try/catch.
authRouter.post("/register", async (req, res) => {
  // `?? {}` : si le corps est absent, on déstructure un objet vide
  // (au lieu de planter sur « cannot destructure undefined »).
  const { username, password } = req.body ?? {};

  // On ne fait JAMAIS confiance aux données envoyées par le client : on valide.
  // 400 = « Bad Request » : la requête est mal formée.
  if (typeof username !== "string" || username.trim().length < 3) {
    return res.status(400).json({ message: "username obligatoire (3 caractères minimum)" });
  }
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "password obligatoire (8 caractères minimum)" });
  }

  const user = await authService.register(username.trim(), password);
  if (!user) {
    // 409 = « Conflict » : la ressource existe déjà.
    return res.status(409).json({ message: "Ce nom d'utilisateur est déjà utilisé" });
  }
  // 201 = « Created » : une ressource a bien été créée.
  res.status(201).json(user);
});

// POST /auth/login : connexion, renvoie un token JWT (publique)
authRouter.post("/login", async (req, res) => {
  const { username, password } = req.body ?? {};

  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "username et password obligatoires" });
  }

  const result = await authService.login(username, password);
  if (!result) {
    // 401 = « Unauthorized » : non authentifié.
    // Message volontairement générique : on ne dit pas si c'est le nom
    // d'utilisateur ou le mot de passe qui est faux.
    return res.status(401).json({ message: "Identifiants invalides" });
  }
  res.json(result); // { token, user }
});

// GET /auth/me : profil de l'utilisateur connecté (PROTÉGÉE)
// `authenticateJWT` est placé entre le chemin et le handler : sans token
// valide, le handler n'est jamais atteint.
authRouter.get("/me", authenticateJWT, (req, res) => {
  // req.user a été rempli par authenticateJWT.
  // Le `!` dit à TypeScript : « je te garantis que ce n'est pas undefined ».
  const user = authService.getUserById(req.user!.sub);
  if (!user) {
    return res.status(404).json({ message: "Utilisateur non trouvé" });
  }
  res.json(user);
});
