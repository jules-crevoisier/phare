# 🌍 Guide de Traduction Automatique - Sienna Accessibility Widget

## Vue d'Ensemble

Le widget Sienna intègre désormais une fonctionnalité de **traduction automatique complète du site web**. Lorsque l'utilisateur change la langue dans le menu d'accessibilité, l'ensemble du contenu du site web hôte est traduit automatiquement en temps réel.

## 🚀 Fonctionnalités Principales

### ✅ Traduction Complète
- **Contenu textuel** : Tous les textes visibles de la page
- **Attributs HTML** : alt, title, placeholder, aria-label, etc.
- **Contenu dynamique** : Détection et traduction automatique du nouveau contenu
- **Préservation du style** : La mise en forme et le design restent intacts

### ✅ APIs de Traduction Gratuites
- **LibreTranslate** : API open-source gratuite (provider principal)
- **MyMemory** : API collaborative gratuite (fallback)
- **Support multi-langues** : Plus de 30 langues supportées

### ✅ Performance Optimisée
- **Cache intelligent** : Évite les re-traductions
- **Traduction progressive** : Contenu visible en priorité
- **Traitement par lots** : Optimisation des appels API
- **Gestion d'erreurs** : Fallback gracieux en cas de problème

## 🏗️ Architecture Technique

### Structure des Modules

```
src/translation/
├── index.ts                     # Point d'entrée principal
├── TranslationConfig.ts         # Configuration et constantes
├── TranslationService.ts        # Service de traduction (APIs)
├── TranslationCache.ts          # Cache intelligent
├── PageScanner.ts               # Scanner de contenu
├── DOMTranslator.ts             # Gestionnaire DOM
├── TranslationPersistence.ts    # Persistance par site
└── PageTranslator.ts            # Orchestrateur principal
```

### Flux de Traduction

1. **Initialisation** : Détection de la langue source et configuration
2. **Scan** : Identification des éléments traduisibles
3. **Priorisation** : Tri par priorité (contenu visible d'abord)
4. **Traduction** : Appels API avec gestion du cache
5. **Application** : Remplacement du contenu dans le DOM
6. **Observation** : Surveillance des changements dynamiques

## 🛠️ Configuration et Utilisation

### Installation Standard

Le système de traduction est automatiquement inclus dans le widget Sienna :

```html
<script src="./dist/sienna.min.js"></script>
```

### Configuration Avancée

```javascript
// Accès au système de traduction
const translator = window.SiennaPlugin.pageTranslator;

// Vérifier le statut
const status = translator.getTranslationStatus();
console.log('Langue actuelle:', status.currentLanguage);
console.log('Progrès:', status.progress + '%');

// Traduire manuellement
await translator.translatePage('es'); // Espagnol

// Restaurer la langue originale
await translator.restoreOriginalPage();
```

### Options de Configuration

```javascript
// Désactiver la traduction automatique
window.SiennaPlugin.setPageTranslationEnabled(false);

// Configuration personnalisée
const customConfig = {
    provider: 'mymemory',
    maxCharsPerRequest: 1000,
    requestDelay: 2000,
    apiUrl: 'https://api.mymemory.translated.net'
};
```

## 🎯 APIs de Traduction Supportées

### LibreTranslate (Recommandé)
- **Type** : Open-source, gratuit
- **Limite** : Aucune (selon l'instance)
- **Qualité** : Bonne
- **Langues** : 30+
- **URL** : https://libretranslate.de

### MyMemory (Fallback)
- **Type** : Collaborative, gratuit
- **Limite** : 1000 caractères/jour
- **Qualité** : Correcte
- **Langues** : 40+
- **URL** : https://api.mymemory.translated.net

## 🔧 Personnalisation Avancée

### Exclusion de Contenu

```css
/* Exclure des éléments spécifiques */
.no-translate {
    /* Sera automatiquement exclu */
}

/* Ou via l'attribut HTML */
<div translate="no">Ce contenu ne sera pas traduit</div>
```

### Sélecteurs d'Exclusion Personnalisés

```javascript
// Ajouter des sélecteurs d'exclusion personnalisés
const excludeSelectors = [
    '.custom-exclude',
    '#sensitive-content',
    '[data-no-translate]'
];
```

### Événements Personnalisés

```javascript
// Écouter les événements de traduction
document.addEventListener('sienna-translation-progress', (event) => {
    console.log(`Progrès: ${event.detail.progress}%`);
});

document.addEventListener('sienna-translation-complete', () => {
    console.log('Traduction terminée !');
});

document.addEventListener('sienna-translation-error', (event) => {
    console.error('Erreur:', event.detail.message);
});
```

## 📊 Performance et Optimisation

### Métriques Recommandées
- **Temps de traduction** : < 3 secondes pour une page standard
- **Taille de cache** : ~1000 entrées (configurable)
- **Taux de réussite** : > 95%

### Optimisations Automatiques
- **Cache persistant** : localStorage pour éviter les re-traductions
- **Priorité visuelle** : Contenu visible traduit en premier
- **Lots optimisés** : Regroupement intelligent des requêtes
- **Délais adaptatifs** : Respect des limites API

### Surveillance des Performances

```javascript
// Statistiques du cache
const cacheStats = translator.cache.getDetailedStats();
console.log('Taille du cache:', cacheStats.size);
console.log('Taux de réussite:', cacheStats.hitRate + '%');

// Statistiques DOM
const domStats = translator.domTranslator.getStats();
console.log('Éléments traduits:', domStats.totalTranslated);
```

## 🔒 Sécurité et Confidentialité

### Protection des Données
- **Pas de stockage permanent** : Contenu traduit non sauvegardé
- **Exclusion automatique** : Formulaires et données sensibles
- **Respect RGPD** : Traitement local et temporaire
- **APIs externes** : Utilisation d'APIs publiques et sécurisées

### Bonnes Pratiques
- **Contenu sensible** : Utiliser `translate="no"`
- **Données personnelles** : Exclusion automatique des formulaires
- **Conformité** : Respecter les réglementations locales

## 🧪 Tests et Validation

### Page de Test Complète
Utilisez `test-translation.html` pour valider toutes les fonctionnalités :

```bash
# Servir la page de test
python -m http.server 8000
# Puis ouvrir http://localhost:8000/test-translation.html
```

### Tests Recommandés
1. **Test de base** : Traduction français → anglais
2. **Test de performance** : Changements rapides de langue
3. **Test de cache** : Re-traduction vers une langue déjà utilisée
4. **Test dynamique** : Ajout de contenu après traduction
5. **Test d'erreur** : Connexion lente ou coupée
6. **Test d'exclusion** : Vérification des éléments non traduits

### Debugging

```javascript
// Mode debug
localStorage.setItem('sienna-translation-debug', 'true');

// Logs détaillés dans la console
console.log('🔍 Scanner:', translator.scanner);
console.log('🌍 Service:', translator.translationService);
console.log('💾 Cache:', translator.cache);
```

## 🚨 Dépannage

### Problèmes Courants

#### Traduction Ne Fonctionne Pas
```javascript
// Vérifier la compatibilité
import { isTranslationSupported } from '@/translation';
console.log('Supporté:', isTranslationSupported());

// Vérifier l'initialisation
const status = window.SiennaPlugin.getPageTranslationStatus();
console.log('Statut:', status);
```

#### API Non Disponible
```javascript
// Le système bascule automatiquement sur MyMemory si LibreTranslate échoue
// Vérifier les logs de la console pour les détails
```

#### Performance Lente
```javascript
// Nettoyer le cache si nécessaire
translator.cache.clear();

// Vérifier la taille du cache
const stats = translator.cache.getStats();
console.log('Taille cache:', stats.size);
```

### Messages d'Erreur

| Erreur | Cause | Solution |
|--------|--------|----------|
| `Translation not supported` | Navigateur incompatible | Vérifier les APIs requises |
| `API rate limit exceeded` | Trop de requêtes | Attendre ou changer d'API |
| `Network error` | Connexion internet | Vérifier la connectivité |
| `Invalid language code` | Code langue invalide | Utiliser un code ISO standard |

## 📈 Roadmap et Améliorations Futures

### Version Actuelle (1.0)
- ✅ Traduction automatique complète
- ✅ APIs gratuites (LibreTranslate, MyMemory)
- ✅ Cache intelligent et persistance
- ✅ Interface utilisateur intégrée

### Améliorations Prévues
- 🔄 **Traduction hors ligne** : Modèles locaux
- 🔄 **Détection automatique** : Langue source automatique
- 🔄 **Traduction contextuelle** : Adaptation par domaine
- 🔄 **Correction collaborative** : Amélioration communautaire
- 🔄 **Analytics** : Statistiques d'utilisation anonymes

## 🤝 Contribution

### Développement
```bash
# Installation des dépendances
npm install

# Développement avec watch
npm run build -- --watch

# Build de production
npm run build -- --minify
```

### Tests
```bash
# Lancer les tests
npm test

# Tests avec coverage
npm run test:coverage
```

### Ajout de Nouvelles Langues
1. Ajouter les codes langue dans `TranslationConfig.ts`
2. Vérifier la compatibilité avec les APIs
3. Tester la traduction bidirectionnelle
4. Mettre à jour la documentation

---

## 📞 Support

Pour toute question ou problème :
- 📧 **Issues GitHub** : [Créer un ticket](https://github.com/bennyluk/Sienna-Accessibility-Widget/issues)
- 📖 **Documentation** : Consultez les fichiers `PLANNING.md` et `TASK.md`
- 🧪 **Tests** : Utilisez `test-translation.html` pour les tests

---

*Sienna Accessibility Widget v2.0 avec Traduction Automatique*



