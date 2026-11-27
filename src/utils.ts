// =============================================================================
// FONCTIONS UTILITAIRES
// =============================================================================

// En JavaScript, on peut lever (`throw`) N'IMPORTE QUOI : une Error, une chaîne,
// un objet… C'est pourquoi TypeScript type une erreur attrapée en `unknown`.
// Cette fonction extrait un message lisible, quelle que soit la forme reçue.
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }
  if (typeof error === "string") {
    return error;
  }
  return "Une erreur inconnue est survenue";
}

// Vérifie qu'une valeur est une chaîne non vide (après suppression des espaces).
// Le « type guard » `value is string` informe TypeScript : si la fonction
// renvoie true, alors `value` est bien une string dans la suite du code.
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// Vérification SIMPLE du format d'un e-mail : « quelque-chose@domaine.extension ».
// (Une validation parfaite des e-mails est très complexe ; ceci suffit ici.)
export function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Vérifie qu'une chaîne est une date ISO valide ("2026-12-03" ou "2026-12-03T09:00").
// `Date.parse` renvoie NaN (« Not a Number ») si la date est incompréhensible.
export function isIsoDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?)?$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}
