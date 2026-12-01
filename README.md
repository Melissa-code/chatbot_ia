# Chatbot IA

Ce projet est un exemple de site e-commerce avec un chatbot intégré 
conçu pour être facilement réutilisable sur n’importe quel site web. 
Le chatbot est injecté via un script JavaScript autonome et peut être 
personnalisé au moyen de différents thèmes visuels (ex: blue, red, dark....)

## Aperçu

<img src="./img/interface_chatbot.png" width="500" alt="interface du site avec le chatbot" />

## Fonctionnalités

- Landing page e-commerce 
- Section produits avec plusieurs cartes 
- Bouton flottant de chat en bas à droite de la page 
- Fenêtre de discussion interactive
- Thèmes personnalisables : bleu, rouge, sombre
- Intégration simple via un seul fichier JavaScript
- Compatible avec une utilisation statique sans dépendances externes

## Stack technique

- HTML
- CSS
- JavaScript
- Node

## Outils 

- Web Browser Preview (plugin VSCODE)

## Comment lancer le projet

1. Cloner le projet `git clone `
2. Se déplaceer dans le projet `cd chatbot_ia`
3. Ouvrir `index.html` dans votre navigateur
4. Le chatbot apparaît automatiquement dans le coin inférieur droit de la page

## Intégration du chatbot

Le script du chatbot est chargé dans la page HTML avec :

```html
<script src="./chatbot/chatbot.js" theme="blue"></script>
```

### Thèmes visuels disponibles pour personnaliser le Chatbot (ses couleurs)

Le paramètre `theme` accepte plusieurs valeurs comme `blue`, `red`, `dark`.

Exemple : 
```html
<script src="./chatbot/chatbot.js" theme="dark"></script>
```


## Configuration de l'API Groq 

### 1. Créer un compte Groq 

- Se rendre sur [https://console.groq.com](https://console.groq.com)

### 2. Générer une clé API 

- Dans la Groq Console, aller dans la section **API Keys** et générer une clé 
- Lui donner un nom et la copier (⚠️ elle n'est affichée qu'une seule fois)

### 3. Configurer une variable d'environnement 

- dans `.env` non committé copier/coller la clé 

```env
CHATBOT_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
CHATBOT_API_URL=https://api.groq.com/openai/v1/chat/completions
MODEL=openai/gpt-oss-20b
```

> Note : Groq a déprécié certains anciens modèles (comme `llama-3.1-8b-instant`).
Vérifie la liste des modèles actifs sur la [page des modèles Groq](https://console.groq.com/docs/models) 
avant de choisir


### 4. Installer les dépendances du serveur

```bash
npm install express cors axios dotenv
```

### 5. Créer le serveur Express

Le serveur (`server.js`) fait office de proxy sécurisé entre le widget chatbot 
(frontend) et l'API Groq : il évite d'exposer la clé API côté client

> ⚠️ Tester `/chat` directement dans le navigateur (barre d'adresse) renverra 
une erreur 404, car cette route n'accepte que les requêtes **POST**, pas **GET**.

Lancer le server `node chatbot/chatbotserver.js`

Lancer la page avec Live Server: `http://127.0.0.1:5500/index.html`


## Créer des outils 

Il s'agit de donner de l'intelligence au bot 

### 1. Scraper une page web avec Puppeteer 

Le 1er outil consiste à récupérer le contenu d'une page web 
(par exemple lire une page de documentation). 

- Créer une page web via **[Notion](https://app.notion.com/)** 
- La page doit être publique et consultable par tout personne disposant du lien
- Installer la blibliothèque JS **Puppeteer** 
```bash
npm i puppeteer
```

- Configurer et résoudre des problèmes Chrome sous Windows
- Par défaut, Puppeteer tente d'utiliser son propre binaire Chrome situé dans .cache/puppeteer. 
- En cas d'erreur d'installation ou de cache corrompu (TimeoutError / IncompleteInstallationError):
```bash
# Vider le cache des navigateurs Puppeteer :
npx puppeteer browsers clear

# Forcer la réinstallation de Chrome par Puppeteer :
npx puppeteer browsers install chrome
```

- Pour éviter les problèmes de téléchargement de binaires sur Windows, 
spécifier le chemin du Chrome déjà installé sur la machine dans puppeteer.launch():
```JavaScript 
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true
});
```

- Dans le code de `tools/fetchDoc.js`, ne récupérer que des éléments
de la page (ex: .notion-page-content) pour économiser des tokens

```JavaScript
//Tester le script 
node tools/fetchDoc.js
```

### 2. Connecter les outils au serveur 

Plutôt que de charger la documentation à chaque message, 
le serveur crée des routes dédiées pour exécuter les scripts Puppeteer 
uniquement quand c'est nécessaire (dans `chatbotserver.js`):

- Création des endpoints `GET /fetchDoc` et `GET /fetchDeliveryPrice` pour lancer 
les scripts via `child_process.exec` et renvoyer le texte extrait au format JSON.

- Configuration du prompt `system` dans `POST /chat` pour que l'IA ne devine pas 
les réponses, mais renvoie un mot-clé JSON précis selon la demande :
  - `{"tool": "documentation"}` pour les questions sur le site ou les produits.
  - `{"tool": "delivery"}` pour les questions sur la livraison.


### 3. Orchestrer les appels côté client (`chatbot.js`)

C'est le script front-end qui fait le lien entre les réponses de l'IA et les outils :

1. **Détection :** Si le bot répond `{"tool": "documentation"}`, le script 
intercepte ce JSON au lieu de l'afficher.
2. **Mise en cache (`localStorage`) :** Il vérifie si la documentation est déjà 
enregistrée dans le navigateur. Si non, il appelle `GET /fetchDoc` et stocke le
résultat en local pour accélérer les prochaines questions.
3. **Réponse finale :** Il réinterroge `POST /chat` en ajoutant le contenu de 
la documentation dans le contexte du message afin que l'IA formule la réponse finale.

#### Aperçu :

<img src="./img/chatbot_response_with_doc.png" width="400" alt="réponse du chatbot IA avec documentation" />


## Licence

Ce projet est réalisé à titre d"exemple 

