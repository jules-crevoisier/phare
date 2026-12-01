# 📋 Sienna Accessibility Widget - Planification du Projet

## 🎯 Objectif Principal
Développer une fonctionnalité de **traduction automatique complète du site web** dans le widget d'accessibilité Sienna. Lorsque l'utilisateur change la langue dans le menu d'accessibilité, l'ensemble du contenu du site web hôte doit être traduit automatiquement.

## 🏗️ Architecture Actuelle

### Structure des Fichiers
```
src/
├── entry.ts                 # Point d'entrée principal
├── sienna.ts                # Module principal du widget
├── i18n/                    # Système de traduction du widget
│   ├── changeLanguage.ts    # Gestion du changement de langue
│   ├── translate.ts         # Fonction de traduction (t())
│   └── Languages.ts         # Configuration des langues
├── locales/                 # Fichiers de traduction (70+ langues)
├── views/
│   ├── widget/              # Interface du bouton d'accessibilité
│   └── menu/                # Interface du menu d'accessibilité
└── tools/                   # Outils d'accessibilité existants
```

### Système de Traduction Actuel
- **Portée** : Limité au widget d'accessibilité uniquement
- **Méthode** : Fichiers JSON statiques pour chaque langue
- **Fonction** : `t(key)` pour traduire les clés du widget
- **Langues supportées** : 70+ langues disponibles

## 🚀 Nouvelle Fonctionnalité : Traduction du Site Web

### Contraintes Techniques
1. **Module externe** : Le widget doit fonctionner sur n'importe quel site web
2. **API gratuite** : Utilisation d'une API de traduction gratuite
3. **Performance** : Traduction rapide et efficace
4. **Compatibilité** : Fonctionnement avec différents types de sites (HTML, SPA, etc.)

### Options d'APIs de Traduction Gratuites
1. **Google Translate (via proxy/scraping)** - Gratuit mais limites d'utilisation
2. **Lingvanex API** - Essai gratuit, puis payant
3. **MyMemory API** - 1000 caractères/jour gratuit
4. **LibreTranslate** - API open-source auto-hébergeable

## 🔧 Architecture Proposée

### 1. Détection et Extraction du Contenu
```typescript
interface PageContentScanner {
  scanTextNodes(): TextNode[]
  identifyTranslatableElements(): Element[]
  excludeWidgetContent(): void
  handleDynamicContent(): void
}
```

### 2. Service de Traduction
```typescript
interface TranslationService {
  translateText(text: string, targetLang: string): Promise<string>
  translateBatch(texts: string[], targetLang: string): Promise<string[]>
  detectLanguage(text: string): Promise<string>
}
```

### 3. Remplacement DOM
```typescript
interface DOMTranslator {
  replaceTextContent(element: Element, translatedText: string): void
  handleAttributes(element: Element): void
  preserveFormatting(): void
  restoreOriginalContent(): void
}
```

### 4. Gestion d'État
```typescript
interface TranslationState {
  originalContent: Map<Element, string>
  currentLanguage: string
  isTranslating: boolean
  translationCache: Map<string, string>
}
```

## 📝 Conventions de Code

### Structure des Fichiers
- **Limite** : Maximum 500 lignes par fichier
- **Organisation** : Modules séparés par fonctionnalité
- **Imports** : Imports relatifs préférés dans les packages

### Nommage
- **Fichiers** : camelCase pour les fonctions, PascalCase pour les classes
- **Variables** : Noms descriptifs et explicites
- **Constantes** : UPPER_SNAKE_CASE

### Documentation
- **Commentaires** : `# Reason:` pour expliquer la logique complexe
- **Types** : Interfaces TypeScript pour tous les contrats
- **README** : Mise à jour lors de nouveaux features

## 🎨 Style et UX

### Intégration Transparente
- Le widget ne doit pas interférer avec le design du site hôte
- Indicateur visuel pendant la traduction
- Possibilité de revenir à la langue originale

### Performance
- Traduction en arrière-plan
- Cache des traductions
- Traduction progressive (contenu visible en priorité)

## 🔒 Sécurité et Confidentialité

### Protection des Données
- Pas de stockage permanent du contenu traduit
- Respect du RGPD
- Option pour désactiver la traduction automatique

### Limitations
- Exclusion du contenu sensible (formulaires, données personnelles)
- Respect des balises `translate="no"`
- Gestion des erreurs gracieuse

## 📊 Métriques de Succès

### Fonctionnelles
- [ ] Traduction complète du contenu visible
- [ ] Support de 10+ langues principales
- [ ] Temps de traduction < 3 secondes
- [ ] Taux de réussite > 95%

### Techniques
- [ ] Compatible avec 90% des sites web standards
- [ ] Pas d'impact sur les performances du site hôte
- [ ] Gestion des erreurs robuste
- [ ] Tests automatisés complets

## 🗓️ Phases de Développement

### Phase 1 : Fondations
- Création du scanner de contenu
- Intégration API de traduction
- Tests de base

### Phase 2 : Traduction DOM
- Système de remplacement du contenu
- Gestion des états
- Cache et optimisations

### Phase 3 : Robustesse
- Gestion des sites dynamiques
- Tests d'intégration
- Optimisations de performance

### Phase 4 : Finalisation
- Documentation complète
- Tests sur différents sites
- Packaging et distribution



