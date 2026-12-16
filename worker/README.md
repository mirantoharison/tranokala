# Koto — Worker du chat IA

Le portfolio est statique (GitHub Pages) : il ne peut pas garder de clé secrète. Ce Worker Cloudflare
la garde à sa place et relaie les questions à l'IA : DeepSeek par défaut, OpenAI possible
(`AI_PROVIDER` dans `wrangler.toml`). Le site ne connaît que l'adresse du Worker.

```
visiteur ──► GitHub Pages (site)  ──POST──►  Worker Cloudflare  ──►  API DeepSeek (ou OpenAI)
                                             clé de l'IA (secret)
                                             origine, limite, tailles
```

Ce que Koto sait de Miranto vient des fichiers du site (`src/data.js`, `src/data.en.js`) : après une
modification du contenu, redéployer le Worker (`npm run deploy`) pour qu'il soit à jour.

## Mise en ligne (une fois)

1. **DeepSeek** : sur https://platform.deepseek.com, créer une clé (API keys) et créditer le compte.
   Le crédit est **prépayé** : c'est le vrai garde-fou, une fois le solde épuisé Koto se tait, sans facture
   surprise. Avec OpenAI à la place : `AI_PROVIDER = "openai"`, secret `OPENAI_API_KEY`, et un
   **plafond de dépenses mensuel** sur le projet de la clé (Settings → Limits).
2. **Cloudflare** : créer un compte gratuit, puis dans ce dossier :

   ```powershell
   cd worker
   npm install
   npx wrangler login
   npx wrangler secret put DEEPSEEK_API_KEY
   npm run deploy
   ```

   `secret put` demande la clé : elle est envoyée à Cloudflare, jamais écrite dans un fichier du dépôt.
   Le déploiement affiche l'adresse du Worker, du type `https://koto.<compte>.workers.dev`.
3. **Vérifier `ALLOWED_ORIGINS`** dans `wrangler.toml` : l'origine exacte du site (sans chemin ni `/`
   final), par exemple `https://mirantoharison.github.io`. Ajouter le domaine perso s'il y en a un.
4. **GitHub** : dans le dépôt, Settings → Secrets and variables → Actions → onglet *Variables*, créer
   `KOTO_URL` avec l'adresse du Worker. Le prochain déploiement du site active la commande `koto`.

## Développement local

```powershell
cd worker
copy .dev.vars.example .dev.vars   # puis y mettre la clé
npm run dev                        # Worker sur http://localhost:8788 (8787 est pris par Baridi)
```

Côté site, mettre `VITE_KOTO_URL=http://localhost:8788` dans `.env.local` puis relancer `npm run dev`.

## Réglages

| Où | Quoi |
|---|---|
| `wrangler.toml` → `AI_PROVIDER` | `deepseek` ou `openai` (le secret correspondant doit exister) |
| `wrangler.toml` → `AI_MODEL` | modèle utilisé (`deepseek-flash` : petit, rapide et économique) |
| `wrangler.toml` → `[[ratelimits]]` | messages autorisés par adresse IP (8 par minute) |
| `koto.js` → `MAX_*` | historique gardé, longueur des questions et des réponses |
| `koto.js` → `buildInstructions` | personnalité et règles de Koto |

Les erreurs côté IA (clé invalide, solde épuisé, secret manquant) apparaissent dans les journaux du Worker :
`npx wrangler tail`. Le visiteur, lui, ne voit qu'un message de Koto.
