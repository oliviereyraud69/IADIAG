# CI/CD — déploiement Vercel

Ce repo est déployé automatiquement via GitHub Actions (`.github/workflows/ci-cd.yml`) :

- **Push sur `main`** → lint puis déploiement en **production**.
- **Pull request vers `main`** → lint puis déploiement en **preview**, avec un commentaire
  automatique sur la PR contenant l'URL de preview.
- Le déploiement ne se lance que si le job `lint` (HTML/CSS/JS) passe.

## ⚠️ Vérifier l'intégration Vercel existante

Si ce repo est **déjà** connecté à un projet Vercel via l'intégration Git native de Vercel
(dashboard Vercel → Project → Settings → Git), Vercel déploie **déjà** automatiquement à
chaque push, indépendamment de ce workflow. Dans ce cas, pour éviter un double déploiement :

- soit désactiver l'intégration Git native dans Vercel (Settings → Git → Disconnect),
- soit supprimer le job `deploy` de ce workflow et ne garder que `lint`.

## Secrets GitHub requis (si l'intégration native n'est pas utilisée)

À ajouter dans **Settings → Secrets and variables → Actions** du repo GitHub :

| Secret              | Où le trouver                                                                 |
|----------------------|-------------------------------------------------------------------------------|
| `VERCEL_TOKEN`        | vercel.com → Account Settings → Tokens → Create Token                        |
| `VERCEL_ORG_ID`       | Dans le repo local : `vercel link` puis lire `.vercel/project.json`           |
| `VERCEL_PROJECT_ID`   | Idem, champ `projectId` de `.vercel/project.json`                            |

Étapes pour générer `.vercel/project.json` :

```bash
npm install --global vercel
vercel login
vercel link   # à la racine du repo, choisir/créer le projet Vercel
cat .vercel/project.json
```
