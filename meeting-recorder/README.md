# Réunion IA

PWA type Plaud pour enregistrer des réunions et générer un compte-rendu, pensée pour minimiser la consommation de tokens IA.

## Comment ça marche

1. **Enregistrement** — capture audio via `MediaRecorder` (micro du téléphone/Mac), stockée localement (IndexedDB), rien n'est envoyé nulle part à ce stade.
2. **Transcription** — faite **sur l'appareil** pendant l'enregistrement (Web Speech API, moteur natif de Safari/Apple). Gratuite, privée, **zéro token IA consommé**.
3. **Compte-rendu** — un **unique appel** à l'API Claude (modèle Haiku par défaut, le moins cher) envoie uniquement le texte transcrit et nettoyé, avec un prompt qui impose une sortie courte et structurée (Résumé / Décisions / Actions / Points de vigilance), sortie plafonnée en tokens. Pas de multi-appels, pas de renvoi de l'audio.
4. Tout est stocké en local dans le navigateur ; supprimer l'app/les données efface les enregistrements.

## Pourquoi c'est économe en tokens

- La transcription (la partie la plus longue/coûteuse d'habitude) est gratuite car faite localement, pas via une API IA facturée au token/à la minute.
- Un seul appel IA par réunion, en fin de process — jamais de résumé automatique en boucle.
- Le texte est nettoyé côté client (espaces, répétitions immédiates) avant envoi.
- Le prompt système impose un format court ; la sortie est plafonnée (`max_tokens` ≈ 700–1600 selon la longueur de la réunion).
- Le modèle utilisé par défaut est Claude Haiku (rapide et économique), configurable via une variable d'environnement si besoin de plus de finesse.

## Déploiement (Vercel)

1. Sur [vercel.com](https://vercel.com), créer un nouveau projet à partir de ce repo.
2. Dans les réglages du projet, mettre **Root Directory** = `meeting-recorder`.
3. Variables d'environnement (Project Settings → Environment Variables) :
   - `ANTHROPIC_API_KEY` (obligatoire) — ta clé depuis [console.anthropic.com](https://console.anthropic.com). Elle reste **côté serveur**, jamais exposée au navigateur.
   - `APP_SECRET` (optionnel) — si définie, une clé d'accès sera demandée côté app (Réglages) avant de pouvoir générer un compte-rendu. Utile si le lien Vercel est partagé/devinable et que tu veux éviter que quelqu'un d'autre déclenche des appels sur ta clé.
   - `CLAUDE_MODEL` (optionnel) — pour changer de modèle, ex. `claude-sonnet-5` si tu veux des CR plus fins (plus cher).
4. Déployer. L'app est servie en HTTPS, requis pour le micro.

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

`localhost` est traité comme sécurisé par les navigateurs, donc le micro fonctionne sans HTTPS en local. L'appel `/api/summarize` nécessite en revanche `vercel dev` (ou un déploiement) pour s'exécuter, puisque c'est une fonction serverless.
