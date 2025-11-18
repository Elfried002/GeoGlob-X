# 🌍 GeoGlob X

![GeoGlob X](https://img.shields.io/badge/GeoGlob-X-blue?style=for-the-badge&logo=globe)
![Version](https://img.shields.io/badge/Version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

Une application web interactive et moderne pour explorer les pays du monde avec des informations détaillées et une interface utilisateur intuitive.

## ✨ Fonctionnalités

### 🔍 Recherche Avancée
- **Recherche en temps réel** par nom de pays
- **Filtrage par continent** (Afrique, Asie, Europe, Amérique du Nord, Amérique du Sud, Océanie)
- **Menu déroulant intelligent** avec recherche intégrée
- **Suggestion automatique** lors de la saisie

### 📊 Informations Détaillées
Pour chaque pays, découvrez :
- 🌍 **Données géographiques** : Continent, région, sous-région
- 👥 **Démographie** : Population avec formatage numérique
- 🏛️ **Gouvernement** : Nom officiel, capitale(s)
- 🗣️ **Culture** : Langues parlées
- 💰 **Économie** : Monnaies et symboles
- 🕒 **Temps** : Fuseaux horaires
- 🎌 **Symboles** : Drapeau et emoji drapeau

### 🎨 Interface Moderne
- **Design responsive** s'adaptant à tous les appareils
- **Animations fluides** et transitions élégantes
- **Thème coloré** avec dégradé bleu-violet
- **Cartes informatives** avec mise en page claire

## 🚀 Démo

![Capture d'écran de GeoGlob X](https://via.placeholder.com/800x400?text=GeoGlob+X+Screenshot)

*📱 L'application est entièrement responsive et fonctionne sur tous les appareils*

## 🛠️ Installation

### Prérequis
- Un navigateur web moderne (Chrome, Firefox, Safari, Edge)
- Connexion internet (pour le chargement initial des données)

### Étapes d'installation
1. Clonez le repository :
```bash
git clone https://github.com/Elfried002/GeoGlob-X.git
```

2. Ouvrez le fichier `index.html` dans votre navigateur :
```bash
cd geoglob-x
open index.html
```

Ou servez les fichiers avec un serveur local :
```bash
# Avec Python 3
python -m http.server 8000

# Avec Node.js (si vous avez http-server installé)
npx http-server
```

3. Accédez à `http://localhost:8000` dans votre navigateur

## 📁 Structure du Projet

```
geoglob-x/
├── index.html          # Page principale
├── style.css           # Styles CSS
├── script.js           # Logique JavaScript
├── README.md           # Documentation
└── assets/            # Dossiers pour ressources supplémentaires
    ├── images/
    └── icons/
```

## 🎯 Utilisation

1. **Lancement** : Ouvrez `index.html` dans votre navigateur
2. **Recherche** : Utilisez la barre de recherche ou le menu déroulant
3. **Filtrage** : Sélectionnez un continent pour affiner les résultats
4. **Exploration** : Cliquez sur un pays pour voir ses informations détaillées
5. **Nouvelle recherche** : Recommencez pour explorer d'autres pays

## 🌐 API Utilisée

L'application utilise l'API REST Countries :
- **Endpoint** : `https://restcountries.com/v3.1/all`
- **Données** : Informations complètes sur 195 pays
- **Fallback** : Base de données locale intégrée en cas d'indisponibilité

## 💻 Technologies

- **HTML5** - Structure sémantique
- **CSS3** - Styles et animations
- **JavaScript ES6+** - Interactivité et logique
- **REST Countries API** - Données en temps réel

## 📱 Compatibilité

| Plateforme | Support |
|------------|---------|
| 🖥️ Desktop | ✅ Complet |
| 📱 Mobile | ✅ Optimisé |
| 🌐 Navigateurs | Chrome, Firefox, Safari, Edge |
| 📶 Connexion | Online/Offline (avec fallback) |

## 🎨 Personnalisation

### Modifier les couleurs
Dans `style.css`, modifiez les variables CSS :
```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    /* Ajoutez vos couleurs personnalisées */
}
```

### Ajouter des fonctionnalités
Dans `script.js`, étendez les fonctions existantes :
```javascript
// Exemple : Ajouter une nouvelle propriété
function displayCountryInfo(country) {
    // Votre code personnalisé ici
}
```

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push sur la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📝 Roadmap

- [ ] 🔄 Mode sombre/clair
- [ ] 📊 Graphiques et statistiques
- [ ] 🌍 Carte interactive
- [ ] 📱 Application mobile
- [ ] 🔍 Recherche avancée (superficie, population, etc.)
- [ ] 💾 Favoris et historique
- [ ] 🌐 Multilangue

## 🐛 Rapport de Bugs

Si vous rencontrez un bug, merci de créer une issue avec :
- Description du problème
- Étapes pour reproduire
- Comportement attendu
- Capture d'écran (si possible)

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👨‍💻 Auteur

**Elfried Gaël YOBOUET**
- GitHub: [@Elfried002](https://github.com/Elfried002)
- Email: votre.elfriedyobouet@gmail.com

## 🙏 Remerciements

- [REST Countries API](https://restcountries.com/) pour les données
- Communauté open source pour les outils et ressources
- Tous les contributeurs et testeurs

## 📞 Support

Si vous avez des questions ou besoin d'aide :
- 📧 Email : votre.email@example.com
- 🐛 Issues : [GitHub Issues](https://github.com/Elfried002/GeoGlob-X/issues)
- 💬 Discussions : [GitHub Discussions](https://github.com/Elfried002/GeoGlob-X/discussions)


**⭐ N'oubliez pas de donner une étoile au projet si vous l'aimez !**

**« Explorer le monde n'a jamais été aussi simple et captivant »** 🌟
