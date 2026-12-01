import { ITranslationConfig } from '@/types/ITranslation';

/**
 * Configuration par défaut pour les services de traduction
 */
export const DEFAULT_TRANSLATION_CONFIGS: Record<string, ITranslationConfig> = {
    libretranslate: {
        provider: 'libretranslate',
        apiUrl: 'https://libretranslate.de', // Instance publique gratuite
        maxCharsPerRequest: 5000,
        requestDelay: 1000, // 1 seconde entre les requêtes
        supportedLanguages: [
            'en', 'fr', 'es', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh',
            'ar', 'hi', 'tr', 'pl', 'nl', 'sv', 'da', 'no', 'fi', 'cs',
            'hu', 'ro', 'bg', 'hr', 'sl', 'sk', 'et', 'lv', 'lt', 'mt'
        ]
    },
    
    mymemory: {
        provider: 'mymemory',
        apiUrl: 'https://api.mymemory.translated.net',
        maxCharsPerRequest: 500, // Limite gratuite
        requestDelay: 1000,
        supportedLanguages: [
            'en', 'fr', 'es', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh-CN',
            'ar', 'hi', 'tr', 'pl', 'nl', 'sv', 'da', 'no', 'fi', 'cs',
            'hu', 'ro', 'bg', 'hr', 'sl', 'sk', 'et', 'lv', 'lt', 'mt',
            'el', 'he', 'th', 'vi', 'id', 'ms', 'tl', 'sw', 'ca', 'eu'
        ]
    },

    endpoint: {
        provider: 'endpoint',
        apiUrl: '',
        maxCharsPerRequest: 4500,
        requestDelay: 150,
        supportedLanguages: ['*']
    }
};

/**
 * Sélecteurs CSS pour exclure du contenu de la traduction
 */
export const DEFAULT_EXCLUDE_SELECTORS = [
    '#asw-widget-host',
    '[data-asw-ignore]',
    '.asw-container',
    '.asw-widget',
    '.asw-menu',
    '.asw-menu-btn',
    'script',
    'style',
    'noscript',
    'iframe',
    'object',
    'embed',
    'canvas',
    'svg',
    'input[type="password"]',
    'input[type="email"]',
    'input[type="hidden"]',
    '[translate="no"]',
    'pre',
    'code',
    '.code',
    '.highlight'
];

/**
 * Attributs HTML à traduire
 */
export const TRANSLATABLE_ATTRIBUTES = [
    'alt',
    'title',
    'placeholder',
    'aria-label',
    'aria-description',
    'data-tooltip',
    'data-title'
];

/**
 * Configuration de priorité pour différents types d'éléments
 * 0 = Haute priorité (contenu visible)
 * 1 = Priorité normale 
 * 2 = Basse priorité (contenu secondaire)
 */
export const ELEMENT_PRIORITY_MAP: Record<string, number> = {
    // Haute priorité - Contenu principal visible
    'h1': 0,
    'h2': 0,
    'h3': 0,
    'p': 0,
    'main': 0,
    'article': 0,
    '.content': 0,
    '.main-content': 0,
    
    // Priorité normale - Contenu secondaire
    'h4': 1,
    'h5': 1,
    'h6': 1,
    'li': 1,
    'td': 1,
    'th': 1,
    'span': 1,
    'div': 1,
    'section': 1,
    
    // Basse priorité - Métadonnées et contenu auxiliaire
    'footer': 2,
    '.footer': 2,
    'aside': 2,
    '.sidebar': 2,
    'small': 2,
    '.meta': 2,
    '.timestamp': 2,
    '.author': 2
};

/**
 * Obtenir la configuration par défaut pour un provider
 */
export function getDefaultConfig(provider: keyof typeof DEFAULT_TRANSLATION_CONFIGS): ITranslationConfig {
    const config = DEFAULT_TRANSLATION_CONFIGS[provider];
    if (!config) {
        throw new Error(`Configuration non trouvée pour le provider: ${provider}`);
    }
    return { ...config };
}

/**
 * Valider une configuration de traduction
 */
export function validateTranslationConfig(config: ITranslationConfig): void {
    if (!config.provider) {
        throw new Error('Provider de traduction requis');
    }
    
    if (!config.apiUrl) {
        throw new Error('URL de l\'API requise');
    }
    
    if (config.maxCharsPerRequest <= 0) {
        throw new Error('Limite de caractères doit être positive');
    }
    
    if (config.requestDelay < 0) {
        throw new Error('Délai de requête ne peut pas être négatif');
    }
    
    if (!Array.isArray(config.supportedLanguages) || config.supportedLanguages.length === 0) {
        throw new Error('Liste des langues supportées requise');
    }
}

/**
 * Obtenir la priorité d'un élément pour la traduction
 */
export function getElementPriority(element: Element): number {
    // Vérifier les sélecteurs spécifiques
    for (const [selector, priority] of Object.entries(ELEMENT_PRIORITY_MAP)) {
        if (element.matches(selector)) {
            return priority;
        }
    }
    
    // Vérifier si l'élément est visible à l'écran (haute priorité)
    const rect = element.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom > 0 && 
                     rect.left < window.innerWidth && rect.right > 0;
    
    if (isVisible) {
        return 0; // Haute priorité pour le contenu visible
    }
    
    // Par défaut, priorité normale
    return 1;
}

/**
 * Vérifier si un élément doit être exclu de la traduction
 */
export function shouldExcludeElement(element: Element): boolean {
    // Vérifier les sélecteurs d'exclusion
    for (const selector of DEFAULT_EXCLUDE_SELECTORS) {
        if (element.matches(selector)) {
            return true;
        }
    }
    
    // Vérifier si l'élément est dans un conteneur exclu
    for (const selector of DEFAULT_EXCLUDE_SELECTORS) {
        if (element.closest(selector)) {
            return true;
        }
    }
    
    // Vérifier l'attribut translate
    const translateAttr = element.getAttribute('translate');
    if (translateAttr === 'no' || translateAttr === 'false') {
        return true;
    }
    
    // Vérifier si l'élément est vide ou ne contient que des espaces
    const textContent = element.textContent?.trim();
    if (!textContent || textContent.length === 0) {
        return true;
    }
    
    // Exclure le contenu qui semble être du code ou des données techniques
    if (/^[\d\s\-_\.\/\\:;,\(\)\[\]{}@#$%^&*+=|<>?~`'"]*$/.test(textContent)) {
        return true;
    }
    
    return false;
}

/**
 * Normaliser le code de langue pour compatibilité avec les APIs
 */
export function normalizeLanguageCode(langCode: string, provider: string): string {
    const code = langCode.toLowerCase().trim();
    
    // Mappings spécifiques par provider
    const mappings: Record<string, Record<string, string>> = {
        mymemory: {
            'zh': 'zh-CN',
            'zh-hans': 'zh-CN',
            'zh-hant': 'zh-TW'
        },
        libretranslate: {
            'zh-cn': 'zh',
            'zh-tw': 'zh',
            'zh-hans': 'zh',
            'zh-hant': 'zh'
        }
    };
    
    const providerMappings = mappings[provider];
    if (providerMappings && providerMappings[code]) {
        return providerMappings[code];
    }
    
    // Retourner le code de base (ex: 'en-US' -> 'en')
    return code.split('-')[0];
}



