// =============================================================================
// CONFIGURATION DE L'APPLICATION EXPRESS
// =============================================================================
// Une requête HTTP traverse les middlewares DANS L'ORDRE où ils sont déclarés
// avec `app.use(...)`, comme sur une chaîne de montage :
//
//   requête → cors → morgan → express.json → routeur → (errorHandler) → réponse
//
// L'ordre est donc important !
// =============================================================================

// Affiche les numéros de ligne du code TypeScript (et non du JavaScript compilé)
// dans les messages d'erreur. Doit être importé en premier.
import "source-map-support/register";

import express from "express";
import cors from "cors";
import morgan from "morgan";
import errorHandler from "./middleware/errorHandler";
import { evenementsRouter } from "./routes/evenementsRouter";
import { authRouter } from "./routes/authRouter";

const app = express();

// CORS (Cross-Origin Resource Sharing) : le front Angular (http://localhost:4200)
// et l'API (http://localhost:3000) n'ont pas la même « origine ». Par sécurité,
// le navigateur bloque ces appels… sauf si le serveur les autorise : c'est le
// rôle de ce middleware. Sans lui, Angular afficherait une erreur CORS.
app.use(cors());

// Journalise chaque requête dans la console : "GET /evenements 200 1234 - 2.1 ms".
app.use(morgan("tiny"));

// Lit le corps des requêtes au format JSON et le place dans `req.body`.
// Sans lui, req.body serait `undefined` dans les POST / PUT.
app.use(express.json());

// Montage des routeurs : toutes les routes de authRouter sont préfixées par
// "/auth", celles de evenementsRouter par "/evenements".
app.use("/auth", authRouter);
app.use("/evenements", evenementsRouter);

// Le gestionnaire d'erreurs est TOUJOURS déclaré en dernier.
app.use(errorHandler);

export default app;
