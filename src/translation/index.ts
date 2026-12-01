/**
 * Module de traduction automatique de page web pour Sienna Accessibility Widget
 * 
 * Ce module permet de traduire automatiquement le contenu d'une page web
 * lorsque l'utilisateur change la langue dans le widget d'accessibilité.
 */

// Types et interfaces
export * from '../types/ITranslation';

// Configuration et utilitaires
export { 
    DEFAULT_TRANSLATION_CONFIGS,
    DEFAULT_EXCLUDE_SELECTORS,
    TRANSLATABLE_ATTRIBUTES,
    ELEMENT_PRIORITY_MAP,
    getDefaultConfig,
    validateTranslationConfig,
    getElementPriority,
    shouldExcludeElement,
    normalizeLanguageCode
} from './TranslationConfig';

// Services principaux
export { TranslationService } from './TranslationService';
export { TranslationCache } from './TranslationCache';
export { PageScanner } from './PageScanner';
export { DOMTranslator } from './DOMTranslator';
export { TranslationPersistence } from './TranslationPersistence';
export { PageTranslator, createPageTranslator } from './PageTranslator';

/**
 * Version du module de traduction
 */
export const TRANSLATION_MODULE_VERSION = '1.0.0';

/**
 * Créer une instance de traducteur prête à l'emploi avec configuration par défaut
 * 
 * @param provider - Provider de traduction à utiliser ('libretranslate' ou 'mymemory')
 * @returns Promise<PageTranslator> - Instance configurée du traducteur
 * 
 * @example
 * ```typescript
 * import { createDefaultTranslator } from '@/translation';
 * 
 * const translator = await createDefaultTranslator('libretranslate');
 * 
 * // Traduire la page en français
 * await translator.translatePage('fr');
 * 
 * // Restaurer la langue originale
 * await translator.restoreOriginalPage();
 * ```
 */
export async function createDefaultTranslator(provider: 'libretranslate' | 'mymemory' = 'libretranslate') {
    const { createPageTranslator } = await import('./PageTranslator');
    return createPageTranslator(provider);
}

/**
 * Utilitaire pour vérifier si la traduction est supportée dans le navigateur
 * 
 * @returns boolean - true si la traduction est supportée
 */
export function isTranslationSupported(): boolean {
    try {
        // Vérifier les APIs nécessaires
        const hasLocalStorage = typeof localStorage !== 'undefined';
        const hasFetch = typeof fetch !== 'undefined';
        const hasPromise = typeof Promise !== 'undefined';
        const hasMap = typeof Map !== 'undefined';
        const hasSet = typeof Set !== 'undefined';
        const hasMutationObserver = typeof MutationObserver !== 'undefined';
        
        return hasLocalStorage && hasFetch && hasPromise && hasMap && hasSet && hasMutationObserver;
    } catch {
        return false;
    }
}

/**
 * Obtenir les informations sur les providers de traduction disponibles
 * 
 * @returns Array d'informations sur les providers
 */
export function getAvailableProviders() {
    return [
        {
            id: 'libretranslate',
            name: 'LibreTranslate',
            description: 'API de traduction open-source gratuite',
            free: true,
            dailyLimit: 'Illimité (selon l\'instance)',
            languages: 30,
            quality: 'Bonne',
            privacy: 'Excellente (open-source)'
        },
        {
            id: 'mymemory',
            name: 'MyMemory',
            description: 'API de traduction collaborative',
            free: true,
            dailyLimit: '1000 caractères/jour',
            languages: 40,
            quality: 'Correcte',
            privacy: 'Bonne'
        }
    ];
}

/**
 * Détecter la langue préférée de l'utilisateur
 * 
 * @returns string - Code de langue (ex: 'fr', 'en', 'es')
 */
export function detectUserLanguage(): string {
    try {
        // Priorité 1: Langue du navigateur
        const browserLang = navigator.language || (navigator as any).userLanguage;
        if (browserLang) {
            return browserLang.toLowerCase().substring(0, 2);
        }
        
        // Priorité 2: Langues acceptées par le navigateur
        const acceptedLanguages = navigator.languages;
        if (acceptedLanguages && acceptedLanguages.length > 0) {
            return acceptedLanguages[0].toLowerCase().substring(0, 2);
        }
        
        return 'en'; // Par défaut
    } catch {
        return 'en';
    }
}

/**
 * Utilitaire pour créer une configuration personnalisée
 * 
 * @param provider - Provider de base
 * @param overrides - Paramètres à surcharger
 * @returns Configuration personnalisée
 */
export function createCustomConfig(
    provider: 'libretranslate' | 'mymemory',
    overrides: Partial<import('../types/ITranslation').ITranslationConfig> = {}
) {
    const baseConfig = getDefaultConfig(provider);
    return {
        ...baseConfig,
        ...overrides
    };
}

/**
 * Constantes utiles
 */
export const TRANSLATION_CONSTANTS = {
    /** Délai par défaut entre les requêtes (ms) */
    DEFAULT_REQUEST_DELAY: 1000,
    
    /** Nombre maximum de caractères par requête */
    MAX_CHARS_PER_REQUEST: 5000,
    
    /** Taille maximale du cache */
    DEFAULT_CACHE_SIZE: 1000,
    
    /** Durée de vie du cache (heures) */
    DEFAULT_CACHE_TTL: 24,
    
    /** Nombre maximum de nœuds à traiter par lot */
    MAX_BATCH_SIZE: 10,
    
    /** Délai d'attente pour l'auto-traduction (ms) */
    AUTO_TRANSLATE_DELAY: 1000
} as const;



