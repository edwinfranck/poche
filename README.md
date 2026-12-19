# poche

Une carte de contacts qui tient dans un QR code. Pas de compte, pas de serveur,
pas de base de données : les infos vivent dans le téléphone, et voyagent dans le
QR code ou dans le lien.

## Ce que ça fait

- **Créer** sa carte : nom, métier, numéro avec indicatif et drapeau, e-mail,
  et ses réseaux (Instagram, WhatsApp, TikTok, LinkedIn, X, YouTube…).
- **Partager** de deux façons :
  - *QR Contact* — une fiche vCard complète, lue hors ligne par l'appareil
    photo, qui propose « Ajouter aux contacts ».
  - *QR Lien* — ouvre une page personnelle avec tous les boutons.
  Le lien se copie, se partage vers WhatsApp / Telegram / X / Facebook /
  LinkedIn / SMS / e-mail, et le QR s'enregistre en image.
- **Personnaliser** : sept couleurs, un sélecteur maison (teinte, intensité,
  clarté, plus douze couleurs toutes prêtes) dont le texte s'adapte seul pour
  rester lisible, et quatre styles de page (Plein, Halo, Dégradé, Grain).
- **Thème clair ou sombre** au choix, dans l'en-tête. Sans choix explicite,
  l'app suit le réglage du téléphone.
- **Installer** : c'est une PWA. Bouton « Installer » dans l'en-tête, bandeau au
  premier passage, et mode d'emploi illustré pour iPhone et pour les navigateurs
  intégrés d'Instagram ou Facebook.

## Comment c'est fait

Tout tient dans `index.html` : pas de build, pas de dépendances, pas d'étape de
compilation. Le générateur de QR (Kazuhiko Arase, MIT) et les drapeaux sont
intégrés au fichier.

| Fichier | Rôle |
| --- | --- |
| `index.html` | toute l'application |
| `sw.js` | service worker, garde l'app hors ligne |
| `manifest.webmanifest` | nom, icônes, couleurs de l'app installée |
| `fonts/` | la police Outfit, embarquée (aucun appel à Google Fonts) |
| `vercel.json` | en-têtes de cache (le service worker ne doit pas être figé) |

### Hors connexion

Le service worker garde chaque fichier séparément : un fichier qui manque ne
fait plus échouer toute l'installation. La police étant locale, l'app est
utilisable sans réseau dès la première visite. Les navigations tentent le
réseau avec un délai de 3 s avant de retomber sur la copie gardée, pour ne pas
rester bloquées sur un réseau présent mais muet.

`vercel.json` ne doit pas activer `cleanUrls` : la redirection de
`/index.html` vers `/` empêche Safari de mettre la page en cache, et le
hors-ligne cesse de marcher.

### Où vont les données

Nulle part. L'état de la carte est dans `localStorage`. Le lien de partage
encode la carte en base64 dans le fragment (`#c…`), qui n'est jamais envoyé au
serveur par le navigateur. Aucune requête réseau n'emporte les infos.

## Développer

```sh
python3 -m http.server 8731
# puis http://127.0.0.1:8731
```

Après chaque changement de `index.html`, monter le numéro de version du cache
dans `sw.js` (`const CACHE = 'poche-vN'`), sinon les appareils déjà installés
gardent l'ancienne version.
