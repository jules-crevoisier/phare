import { ITranslationService, ITranslationConfig } from '@/types/ITranslation';
import { normalizeLanguageCode } from './TranslationConfig';

/**
 * Service de traduction utilisant différentes APIs gratuites
 */
export class TranslationService implements ITranslationService {
    private config: ITranslationConfig | null = null;
    private requestQueue: Array<() => Promise<void>> = [];
    private isProcessingQueue = false;
    private lastRequestTime = 0;

    async initialize(config: ITranslationConfig): Promise<void> {
        this.config = config;
        console.log(`🔧 Service de traduction initialisé avec ${config.provider}`);
    }

    async translateText(text: string, fromLang: string, toLang: string): Promise<string> {
        if (!this.config) {
            throw new Error('Service de traduction non initialisé');
        }

        if (!text.trim()) {
            return text;
        }

        // Normaliser les codes de langue
        const normalizedFrom = normalizeLanguageCode(fromLang, this.config.provider);
        const normalizedTo = normalizeLanguageCode(toLang, this.config.provider);

        if (normalizedFrom === normalizedTo) {
            return text; // Pas besoin de traduire
        }

        // Vérifier la longueur du texte
        if (text.length > this.config.maxCharsPerRequest) {
            throw new Error(`Texte trop long (${text.length} > ${this.config.maxCharsPerRequest} caractères)`);
        }

        try {
            switch (this.config.provider) {
                case 'libretranslate':
                    return await this.translateWithLibreTranslate(text, normalizedFrom, normalizedTo);
                case 'mymemory':
                    return await this.translateWithMyMemory(text, normalizedFrom, normalizedTo);
                case 'endpoint':
                    return await this.translateWithEndpoint(text, normalizedFrom, normalizedTo);
                default:
                    throw new Error(`Provider non supporté: ${this.config.provider}`);
            }
        } catch (error) {
            console.error('❌ Erreur de traduction:', error);
            throw error;
        }
    }

    async translateBatch(texts: string[], fromLang: string, toLang: string): Promise<string[]> {
        if (!texts.length) return [];

        const results: string[] = [];
        
        // Traiter par lots pour respecter les limites de l'API
        for (let i = 0; i < texts.length; i += 10) { // Lots de 10 textes max
            const batch = texts.slice(i, i + 10);
            const batchPromises = batch.map(text => 
                this.queueRequest(() => this.translateText(text, fromLang, toLang))
            );
            
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
        }

        return results;
    }

    async detectLanguage(text: string): Promise<string> {
        if (!this.config) {
            throw new Error('Service de traduction non initialisé');
        }

        // Détection simple basée sur des patterns courants
        // Note: Les APIs gratuites ont souvent des limites pour la détection
        const patterns: Record<string, RegExp[]> = {
            'fr': [
                /\b(le|la|les|un|une|des|et|ou|de|du|dans|sur|avec|pour|par|ce|cette|ces)\b/gi,
                /\b(français|france|bonjour|merci|oui|non)\b/gi
            ],
            'es': [
                /\b(el|la|los|las|un|una|y|o|de|del|en|con|por|para|este|esta|estos)\b/gi,
                /\b(español|españa|hola|gracias|sí|no)\b/gi
            ],
            'de': [
                /\b(der|die|das|ein|eine|und|oder|von|in|mit|für|durch|dieser|diese)\b/gi,
                /\b(deutsch|deutschland|hallo|danke|ja|nein)\b/gi
            ],
            'it': [
                /\b(il|la|lo|gli|le|un|una|e|o|di|del|in|con|per|da|questo|questa)\b/gi,
                /\b(italiano|italia|ciao|grazie|sì|no)\b/gi
            ],
            'pt': [
                /\b(o|a|os|as|um|uma|e|ou|de|do|da|em|com|para|por|este|esta|estes)\b/gi,
                /\b(português|brasil|olá|obrigado|sim|não)\b/gi
            ]
        };

        let bestMatch = 'en';
        let bestScore = 0;

        for (const [lang, regexes] of Object.entries(patterns)) {
            let score = 0;
            for (const regex of regexes) {
                const matches = text.match(regex);
                if (matches) {
                    score += matches.length;
                }
            }
            
            if (score > bestScore) {
                bestScore = score;
                bestMatch = lang;
            }
        }

        return bestScore > 0 ? bestMatch : 'en';
    }

    isLanguageSupported(language: string): boolean {
        if (!this.config) return false;
        if (this.config.provider === 'endpoint' || this.config.supportedLanguages.includes('*')) {
            return true;
        }
        const normalizedLang = normalizeLanguageCode(language, this.config.provider);
        return this.config.supportedLanguages.includes(normalizedLang);
    }

    getSupportedLanguages(): string[] {
        return this.config?.supportedLanguages || [];
    }

    /**
     * Traduction avec LibreTranslate
     */
    private async translateWithLibreTranslate(text: string, fromLang: string, toLang: string): Promise<string> {
        if (!this.config) throw new Error('Configuration manquante');

        const response = await fetch(`${this.config.apiUrl}/translate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                q: text,
                source: fromLang,
                target: toLang,
                format: 'text'
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Erreur LibreTranslate (${response.status}): ${errorText}`);
        }

        const result = await response.json();
        
        if (result.error) {
            throw new Error(`Erreur LibreTranslate: ${result.error}`);
        }

        return result.translatedText || text;
    }

    /**
     * Traduction avec MyMemory
     */
    private async translateWithMyMemory(text: string, fromLang: string, toLang: string): Promise<string> {
        if (!this.config) throw new Error('Configuration manquante');

        const params = new URLSearchParams({
            q: text,
            langpair: `${fromLang}|${toLang}`
        });

        const response = await fetch(`${this.config.apiUrl}/get?${params}`);

        if (!response.ok) {
            throw new Error(`Erreur MyMemory (${response.status}): ${response.statusText}`);
        }

        const result = await response.json();

        if (result.responseStatus !== 200) {
            throw new Error(`Erreur MyMemory: ${result.responseDetails || 'Erreur inconnue'}`);
        }

        return result.responseData?.translatedText || text;
    }

    /**
     * Traduction via l'endpoint du site.
     * Contrat : POST { q, source, target, format } → { translatedText }.
     * Le site (Symfony, Angular, autre) garde la clé du prestataire.
     *
     * @param text - Texte source
     * @param fromLang - Langue source
     * @param toLang - Langue cible
     * @returns Texte traduit
     */
    private async translateWithEndpoint(text: string, fromLang: string, toLang: string): Promise<string> {
        if (!this.config?.apiUrl) {
            throw new Error('Endpoint de traduction manquant');
        }

        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (this.config.apiKey) {
            headers.Authorization = `Bearer ${this.config.apiKey}`;
        }

        const response = await fetch(this.config.apiUrl, {
            method: 'POST',
            headers,
            credentials: 'same-origin',
            body: JSON.stringify({ q: text, source: fromLang, target: toLang, format: 'text' })
        });

        if (!response.ok) {
            throw new Error(`Erreur endpoint (${response.status})`);
        }

        const result: unknown = await response.json();
        if (typeof result === 'object' && result !== null && 'translatedText' in result) {
            const translated = (result as { translatedText?: unknown }).translatedText;
            if (typeof translated === 'string') {
                return translated;
            }
        }

        throw new Error('Réponse de traduction invalide');
    }

    /**
     * Ajouter une requête à la queue avec gestion du délai
     */
    private async queueRequest<T>(request: () => Promise<T>): Promise<T> {
        return new Promise((resolve, reject) => {
            this.requestQueue.push(async () => {
                try {
                    const result = await request();
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            });

            if (!this.isProcessingQueue) {
                this.processQueue();
            }
        });
    }

    /**
     * Traiter la queue de requêtes avec respect des délais
     */
    private async processQueue(): Promise<void> {
        if (this.isProcessingQueue || this.requestQueue.length === 0) {
            return;
        }

        this.isProcessingQueue = true;

        while (this.requestQueue.length > 0) {
            const request = this.requestQueue.shift();
            if (!request) continue;

            // Respecter le délai entre les requêtes
            const timeSinceLastRequest = Date.now() - this.lastRequestTime;
            if (timeSinceLastRequest < (this.config?.requestDelay || 1000)) {
                const waitTime = (this.config?.requestDelay || 1000) - timeSinceLastRequest;
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }

            try {
                await request();
            } catch (error) {
                console.error('❌ Erreur dans la queue de traduction:', error);
            }

            this.lastRequestTime = Date.now();
        }

        this.isProcessingQueue = false;
    }

    /**
     * Nettoyer les ressources
     */
    dispose(): void {
        this.requestQueue = [];
        this.isProcessingQueue = false;
        this.config = null;
    }
}



