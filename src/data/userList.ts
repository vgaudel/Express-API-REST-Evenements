// =============================================================================
// « BASE DE DONNÉES » DES COMPTES (en mémoire)
// =============================================================================
// Même principe que EvenementList : un tableau privé + une instance unique.
// Les comptes créés sont perdus à chaque redémarrage du serveur.
//
// Cette classe ne fait QUE stocker : elle ne connaît ni bcrypt ni JWT.
// (Séparation des responsabilités : la logique est dans services/authService.ts.)
// =============================================================================

import { IUser, Role } from "./user";

export class UserList {
  private users: IUser[] = [];
  private nextId = 1; // compteur simple pour générer les identifiants

  findByUsername(username: string): IUser | undefined {
    return this.users.find((u) => u.username === username);
  }

  findById(id: string): IUser | undefined {
    return this.users.find((u) => u.id === id);
  }

  add(username: string, passwordHash: string, role: Role): IUser {
    // `this.nextId++` : utilise la valeur actuelle PUIS l'incrémente.
    const user: IUser = { id: String(this.nextId++), username, passwordHash, role };
    this.users.push(user);
    return user;
  }
}

export const userListManager = new UserList();
