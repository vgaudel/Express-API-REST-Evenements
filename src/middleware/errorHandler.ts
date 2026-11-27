// =============================================================================
// MIDDLEWARE DE GESTION DES ERREURS
// =============================================================================
// Express reconnaît un gestionnaire d'erreurs à sa signature : il a QUATRE
// paramètres (error, req, res, next) au lieu de trois.
// Il doit être enregistré EN DERNIER dans server.ts, après toutes les routes.
//
// Si une route lève une exception (y compris dans un handler `async`, depuis
// Express 5), c'est ici qu'elle arrive : le client reçoit un JSON propre
// plutôt qu'une page d'erreur HTML.
// =============================================================================

import { Request, Response, NextFunction } from "express";
import { getErrorMessage } from "../utils";

export default function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Si une réponse a déjà commencé à être envoyée, on ne peut plus en envoyer
  // une autre : on délègue au gestionnaire d'erreurs par défaut d'Express.
  if (res.headersSent) {
    next(error);
    return;
  }

  // 500 = « Internal Server Error » : une erreur inattendue côté serveur.
  res.status(500).json({
    error: {
      message: getErrorMessage(error),
    },
  });
}
