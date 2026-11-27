// =============================================================================
// POINT D'ENTRÉE : démarre le serveur HTTP
// =============================================================================
// La configuration de l'application (middlewares, routes) est dans server.ts.
// Ici, on se contente de la mettre à l'écoute sur un port.
// Séparer les deux permet, par exemple, de tester `app` sans ouvrir de port.
// =============================================================================

import app from "./server";

// Le port vient du fichier .env (variable PORT), 3000 par défaut.
// `process.env` ne contient que des chaînes : on convertit en nombre.
const port = parseInt(process.env.PORT || "3000");

app.listen(port, () => {
  console.log(`Serveur démarré : http://localhost:${port}`);
});
