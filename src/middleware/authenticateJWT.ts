// =============================================================================
// MIDDLEWARE « GARDIEN » : vérifie le token JWT avant d'accéder à une route
// =============================================================================
// Un middleware Express est une fonction (req, res, next) exécutée AVANT le
// handler de la route. Il a deux choix :
//   - laisser passer la requête en appelant `next()` ;
//   - ou la bloquer en répondant lui-même (ici : 401 Unauthorized).
//
// Utilisation dans un routeur : on le place entre le chemin et le handler :
//   router.post("/", authenticateJWT, (req, res) => { ... });
// =============================================================================

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JwtPayload } from "../data/user";
import { authService } from "../services/authService";

// Express ne connaît pas `req.user`. On « augmente » son type Request pour
// que les handlers placés APRÈS ce middleware puissent lire req.user, typé.
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// Le client doit envoyer l'en-tête HTTP :   Authorization: Bearer <token>
// (« Bearer » signifie « porteur » : celui qui porte le badge.)
//
// Le paramètre générique <P> laisse TypeScript déduire le type de req.params
// de chaque route. Sans lui, req.params.id deviendrait « string | string[] »
// et la compilation échouerait dans les routes.
export function authenticateJWT<P>(req: Request<P>, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  // 1) L'en-tête est-il présent et bien formé ?
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token manquant (en-tête Authorization: Bearer <token>)" });
  }

  // 2) On extrait le token (tout ce qui suit "Bearer ").
  const token = authHeader.substring("Bearer ".length).trim();

  try {
    // 3) On le vérifie. S'il est valide, on mémorise son contenu dans req.user :
    //    le handler suivant saura QUI appelle.
    req.user = authService.verifyToken(token);
    next(); // token valide : on passe au handler suivant
  } catch (error) {
    // 4) Token invalide ou expiré : on bloque.
    const message = error instanceof jwt.TokenExpiredError ? "Token expiré" : "Token invalide";
    res.status(401).json({ message });
  }
}
