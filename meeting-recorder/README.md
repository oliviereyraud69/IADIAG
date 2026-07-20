# Réunion IA

PWA type Plaud pour enregistrer des réunions et préparer un compte-rendu, sans clé API et en minimisant la consommation de tokens IA.

## Comment ça marche

1. **Enregistrement** — capture audio via `MediaRecorder` (micro du téléphone/Mac), stockée localement (IndexedDB), rien n'est envoyé nulle part à ce stade.
2. **Transcription** — faite **sur l'appareil** pendant l'enregistrement (Web Speech API, moteur natif de Safari/Apple). Gratuite, privée, **zéro token IA consommé**.
3. **Compte-rendu** — pas d'appel API automatique : un bouton **« Copier le prompt pour Claude.ai »** met dans le presse-papiers un prompt tout prêt (instructions + transcription nettoyée) et ouvre claude.ai dans un nouvel onglet. Tu colles le prompt, récupères la réponse de Claude, puis la colles dans l'app via **« Coller le compte-rendu »** — elle est alors sauvegardée et affichée en local.
4. Tout est stocké en local dans le navigateur ; supprimer l'app/les données efface les enregistrements.

## Pourquoi c'est économe en tokens (et sans clé API)

- La transcription (la partie la plus longue/coûteuse d'habitude) est gratuite car faite localement, pas via une API facturée au token/à la minute.
- Aucune fonction serverless, aucune clé Anthropic à gérer : tu utilises ton compte claude.ai existant (y compris un compte pro/entreprise où la création de clés API en self-service est désactivée).
- Le prompt copié impose un format court et structuré (Résumé / Décisions / Actions / Points de vigilance) — pas de recopie de la transcription brute dans la réponse.
- Un seul échange par réunion, à la demande — jamais de résumé automatique en boucle.

## Déploiement (Vercel)

Purement statique — aucune variable d'environnement, aucune fonction serverless.

1. Sur [vercel.com](https://vercel.com), créer un nouveau projet à partir de ce repo.
2. Dans les réglages du projet, mettre **Root Directory** = `meeting-recorder`.
3. Déployer. L'app est servie en HTTPS, requis pour le micro.

## Installation sur iPhone

Safari → ouvrir l'URL → bouton Partager → **Sur l'écran d'accueil**. L'app s'ouvre alors en plein écran comme une app native.

**Limite iOS** : Safari suspend le micro si l'app passe en arrière-plan ou que l'écran se verrouille — il faut garder l'app au premier plan pendant l'enregistrement (contrainte des PWA sur iOS, pas contournable sans passer par une app native).

## Installation sur Mac

Safari (Sonoma+) → menu **Fichier → Ajouter au Dock**. Ou Chrome/Edge → icône d'installation dans la barre d'adresse.

## Développement local

```bash
cd meeting-recorder
npx serve .
```

`localhost` est traité comme sécurisé par les navigateurs, donc le micro fonctionne sans HTTPS en local.
