/**
 * Types et interfaces pour le système de traduction automatique du site web
 */

// Configuration du service de traduction
export interface ITranslationConfig {
    /** API de traduction à utiliser */
    provider: 'libretranslate' | 'mymemory' | 'google-proxy' | 'endpoint';
    /** URL de l'API (pour LibreTranslate auto-hébergé) */
    apiUrl?: string;
    /** Clé API si nécessaire */
    apiKey?: string;
    /** Limite de caractères par requête */
    maxCharsPerRequest: number;
    /** Délai entre les requêtes (ms) */
    requestDelay: number;
    /** Langues supportées par le provider */
    supportedLanguages: string[];
}

// Nœud de texte à traduire
export interface ITranslatableNode {
    /** Élément DOM contenant le texte */
    element: Element;
    /** Type de contenu (textContent, attribute, etc.) */
    contentType: 'text' | 'attribute' | 'placeholder';
    /** Nom de l'attribut si contentType = 'attribute' */
    attributeName?: string;
    /** Texte original */
    originalText: string;
    /** Texte traduit */
    translatedText?: string;
    /** Identifiant unique pour le cache */
    cacheKey: string;
    /** Priorité de traduction (0 = haute, 1 = normale, 2 = basse) */
    priority: number;
}

// État de traduction d'un nœud
export interface ITranslationState {
    /** Statut de la traduction */
    status: 'pending' | 'translating' | 'completed' | 'error';
    /** Message d'erreur si applicable */
    errorMessage?: string;
    /** Timestamp de la traduction */
    timestamp?: number;
}

// Service de traduction
export interface ITranslationService {
    /** Initialiser le service avec la configuration */
    initialize(config: ITranslationConfig): Promise<void>;
    
    /** Traduire un texte simple */
    translateText(text: string, fromLang: string, toLang: string): Promise<string>;
    
    /** Traduire plusieurs textes en lot */
    translateBatch(texts: string[], fromLang: string, toLang: string): Promise<string[]>;
    
    /** Détecter la langue d'un texte */
    detectLanguage(text: string): Promise<string>;
    
    /** Vérifier si une langue est supportée */
    isLanguageSupported(language: string): boolean;
    
    /** Obtenir la liste des langues supportées */
    getSupportedLanguages(): string[];
}

// Scanner de contenu de page
export interface IPageScanner {
    /** Scanner tous les nœuds traduisibles de la page */
    scanPage(): ITranslatableNode[];
    
    /** Scanner un élément spécifique */
    scanElement(element: Element): ITranslatableNode[];
    
    /** Détecter la langue principale de la page */
    detectPageLanguage(): string;
    
    /** Vérifier si un élément doit être exclu de la traduction */
    shouldExcludeElement(element: Element): boolean;
    
    /** Observer les changements DOM pour les sites dynamiques */
    observeChanges(callback: (newNodes: ITranslatableNode[]) => void): void;
    
    /** Arrêter l'observation des changements */
    stopObserving(): void;
}

// Gestionnaire de traduction DOM
export interface IDOMTranslator {
    /** Appliquer une traduction à un nœud */
    applyTranslation(node: ITranslatableNode, translatedText: string): void;
    
    /** Restaurer le contenu original d'un nœud */
    restoreOriginal(node: ITranslatableNode): void;
    
    /** Restaurer tout le contenu original de la page */
    restoreAllOriginal(): void;
    
    /** Vérifier si un nœud est actuellement traduit */
    isTranslated(node: ITranslatableNode): boolean;
    
    /** Obtenir le texte actuel d'un nœud (original ou traduit) */
    getCurrentText(node: ITranslatableNode): string;
}

// Cache de traductions
export interface ITranslationCache {
    /** Obtenir une traduction depuis le cache */
    get(key: string, fromLang: string, toLang: string): string | null;
    
    /** Sauvegarder une traduction dans le cache */
    set(key: string, fromLang: string, toLang: string, translation: string): void;
    
    /** Vérifier si une traduction est en cache */
    has(key: string, fromLang: string, toLang: string): boolean;
    
    /** Nettoyer le cache (optionnel: par langue ou âge) */
    clear(filter?: { language?: string; olderThan?: number }): void;
    
    /** Obtenir les statistiques du cache */
    getStats(): { size: number; hitRate: number };
}

// Gestionnaire principal de traduction
export interface IPageTranslator {
    /** Initialiser le traducteur */
    initialize(config: ITranslationConfig): Promise<void>;
    
    /** Traduire la page vers une langue */
    translatePage(targetLanguage: string): Promise<void>;
    
    /** Restaurer la page dans sa langue originale */
    restoreOriginalPage(): Promise<void>;
    
    /** Obtenir l'état actuel de la traduction */
    getTranslationStatus(): {
        isTranslating: boolean;
        currentLanguage: string | null;
        originalLanguage: string;
        progress: number; // 0-100
        totalNodes: number;
        translatedNodes: number;
        errorNodes: number;
    };
    
    /** Événements de progression */
    onProgress(callback: (progress: number) => void): void;
    onComplete(callback: () => void): void;
    onError(callback: (error: Error) => void): void;
    
    /** Nettoyer les ressources */
    dispose(): void;
}

// Configuration persistante par site
export interface ISiteTranslationSettings {
    /** Domaine du site */
    domain: string;
    /** Langue choisie par l'utilisateur pour ce site */
    preferredLanguage: string;
    /** Langue originale détectée */
    originalLanguage: string;
    /** Timestamp de la dernière utilisation */
    lastUsed: number;
    /** Préférences spécifiques au site */
    sitePreferences: {
        /** Exclure certains sélecteurs CSS */
        excludeSelectors?: string[];
        /** Forcer l'inclusion de certains sélecteurs */
        includeSelectors?: string[];
        /** Désactiver la traduction automatique */
        disableAutoTranslation?: boolean;
    };
}

// Gestionnaire de persistance
export interface ITranslationPersistence {
    /** Sauvegarder les paramètres pour un site */
    saveSettings(domain: string, settings: ISiteTranslationSettings): void;
    
    /** Charger les paramètres pour un site */
    loadSettings(domain: string): ISiteTranslationSettings | null;
    
    /** Obtenir tous les sites sauvegardés */
    getAllSites(): ISiteTranslationSettings[];
    
    /** Supprimer les paramètres d'un site */
    removeSettings(domain: string): void;
    
    /** Nettoyer les paramètres anciens */
    cleanup(olderThanDays: number): void;
}



