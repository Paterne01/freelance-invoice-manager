# Freelance Invoice Manager

Une application SaaS pour gérer les factures des freelances avec authentification sécurisée et tableau de bord analytique.

## Fonctionnalités

- **Authentification** : Inscription et connexion sécurisées avec JWT
- **Gestion des factures** : Création, édition, suppression et suivi des factures
- **Tableau de bord** : Statistiques en temps réel (factures totales, payées, en attente, montant total)
- **Interface intuitive** : Design responsive avec Bootstrap et Vue.js

## Prérequis

- Node.js (v16 ou supérieur)
- MongoDB (local ou cloud)
- npm ou yarn

## Installation

### Backend

1. Clonez le dépôt
2. Accédez au dossier backend : `cd backend`
3. Installez les dépendances : `npm install`
4. Créez un fichier `.env` à partir de `.env.example` et configurez les variables d'environnement
5. Démarrez le serveur : `npm start` (ou `npm run dev` pour le mode développement)

### Frontend

1. Accédez au dossier frontend : `cd ../frontend`
2. Ouvrez le fichier `index.html` dans votre navigateur (ou utilisez un serveur local comme `live-server`)

## Configuration

Créez un fichier `.env` dans le dossier backend avec les variables suivantes :

env
MONGODB_URI=mongodb://localhost:27017/freelance-invoice-manager
JWT_SECRET=votre_secret_jwt_ici
PORT=3000


## Stack Technique

- **Backend** : Node.js, Express, MongoDB, JWT, bcryptjs
- **Frontend** : Vue.js 3, Bootstrap 5, Vanilla JavaScript
- **Base de données** : MongoDB (NoSQL)

## Sécurité

- Chiffrement des mots de passe avec bcrypt
- Authentification JWT avec expiration de 7 jours
- Validation des entrées côté serveur
- Protection contre les attaques CSRF (via CORS)

## Roadmap

- [ ] Export des factures en PDF
- [ ] Rappels automatiques par email
- [ ] Intégration avec des passerelles de paiement (Stripe, PayPal)
- [ ] Support multilingue
- [ ] Application mobile (React Native)

## Licence

MIT

## Auteurs

- [Votre Nom](https://github.com/votre-profil)
