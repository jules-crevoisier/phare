import { 
    IPageTranslator, 
    ITranslationConfig, 
    ITranslatableNode,
    ITranslationState 
} from '@/types/ITranslation';
import { TranslationService } from './TranslationService';
import { TranslationCache } from './TranslationCache';
import { PageScanner } from './PageScanner';
import { DOMTranslator } from './DOMTranslator';
import { TranslationPersistence } from './TranslationPersistence';
import { getDefaultConfig } from './TranslationConfig';
import { pluginConfig } from '@/globals/pluginConfig';

/**
 * Gestionnaire principal de traduction de page
 */
export class PageTranslator implements IPageTranslator {
    private translationService: TranslationService;
    private cache: TranslationCache;
    private scanner: PageScanner;
    private domTranslator: DOMTranslator;
    private persistence: TranslationPersistence;
    
    private currentLanguage: string | null = null;
    private originalLanguage: string = 'en';
    private isTranslating = false;
    private translatableNodes: ITranslatableNode[] = [];
    private nodeStates: Map<string, ITranslationState> = new Map();
    
    // Callbacks d'événements
    private progressCallback: ((progress: number) => void) | null = null;
    private completeCallback: (() => void) | null = null;
    private errorCallback: ((error: Error) => void) | null = null;

    constructor() {
        this.translationService = new TranslationService();
        this.cache = new TranslationCache();
        this.scanner = new PageScanner();
        this.domTranslator = new DOMTranslator();
        this.persistence = new TranslationPersistence();
    }

    async initialize(config: ITranslationConfig): Promise<void> {
        console.log('🚀 Initialisation du traducteur de page...');
        
        try {
            await this.translationService.initialize(config);
            
            // Détecter la langue originale de la page
            this.originalLanguage = this.scanner.detectPageLanguage();
            console.log(`🌍 Langue originale détectée: ${this.originalLanguage}`);
            
            // Observer les changements DOM pour les sites dynamiques
            this.scanner.observeChanges((newNodes) => {
                if (this.currentLanguage && this.currentLanguage !== this.originalLanguage) {
                    this.translateNewNodes(newNodes);
                }
            });
            
            console.log('✅ Traducteur de page initialisé');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
            throw error;
        }
    }

    async translatePage(targetLanguage: string): Promise<void> {
        if (this.isTranslating) {
            console.log('⏳ Traduction déjà en cours...');
            return;
        }

        if (targetLanguage === this.originalLanguage) {
            console.log('🔄 Retour à la langue originale');
            return this.restoreOriginalPage();
        }

        if (targetLanguage === this.currentLanguage) {
            console.log('ℹ️ Page déjà dans la langue demandée');
            return;
        }

        console.log(`🌍 Début de la traduction vers ${targetLanguage}`);
        this.isTranslating = true;
        
        try {
            // Restaurer d'abord si une traduction est active
            if (this.currentLanguage) {
                await this.restoreOriginalPage();
            }

            // Scanner le contenu de la page
            this.translatableNodes = this.scanner.scanPage();
            console.log(`📊 ${this.translatableNodes.length} éléments à traduire`);

            if (this.translatableNodes.length === 0) {
                console.log('ℹ️ Aucun contenu à traduire trouvé');
                this.isTranslating = false;
                return;
            }

            // Initialiser les états des nœuds
            this.nodeStates.clear();
            for (const node of this.translatableNodes) {
                this.nodeStates.set(node.cacheKey, { status: 'pending' });
            }

            // Traiter par lots selon la priorité
            await this.translateNodesByPriority(targetLanguage);
            
            this.currentLanguage = targetLanguage;
            
            // Sauvegarder les préférences
            this.persistence.saveCurrentSiteSettings({
                preferredLanguage: targetLanguage,
                originalLanguage: this.originalLanguage
            });

            console.log(`✅ Traduction terminée vers ${targetLanguage}`);
            this.completeCallback?.();
            
        } catch (error) {
            console.error('❌ Erreur lors de la traduction:', error);
            this.errorCallback?.(error as Error);
            
            // Restaurer en cas d'erreur
            if (this.currentLanguage) {
                await this.restoreOriginalPage();
            }
            
        } finally {
            this.isTranslating = false;
        }
    }

    async restoreOriginalPage(): Promise<void> {
        if (!this.currentLanguage) {
            console.log('ℹ️ Page déjà dans la langue originale');
            return;
        }

        console.log('🔄 Restauration de la langue originale...');
        
        try {
            this.domTranslator.restoreAllOriginal();
            this.currentLanguage = null;
            this.nodeStates.clear();
            
            console.log('✅ Page restaurée dans la langue originale');
            this.completeCallback?.();
            
        } catch (error) {
            console.error('❌ Erreur lors de la restauration:', error);
            this.errorCallback?.(error as Error);
        }
    }

    getTranslationStatus(): {
        isTranslating: boolean;
        currentLanguage: string | null;
        originalLanguage: string;
        progress: number;
        totalNodes: number;
        translatedNodes: number;
        errorNodes: number;
    } {
        let translatedNodes = 0;
        let errorNodes = 0;

        for (const state of this.nodeStates.values()) {
            if (state.status === 'completed') translatedNodes++;
            if (state.status === 'error') errorNodes++;
        }

        const progress = this.translatableNodes.length > 0 
            ? Math.round((translatedNodes / this.translatableNodes.length) * 100)
            : 0;

        return {
            isTranslating: this.isTranslating,
            currentLanguage: this.currentLanguage,
            originalLanguage: this.originalLanguage,
            progress,
            totalNodes: this.translatableNodes.length,
            translatedNodes,
            errorNodes
        };
    }

    onProgress(callback: (progress: number) => void): void {
        this.progressCallback = callback;
    }

    onComplete(callback: () => void): void {
        this.completeCallback = callback;
    }

    onError(callback: (error: Error) => void): void {
        this.errorCallback = callback;
    }

    dispose(): void {
        console.log('🧹 Nettoyage du traducteur de page...');
        
        this.scanner.dispose();
        this.domTranslator.dispose();
        this.persistence.dispose();
        this.cache.dispose();
        this.translationService.dispose();
        
        this.translatableNodes = [];
        this.nodeStates.clear();
        this.currentLanguage = null;
        this.isTranslating = false;
        
        // Nettoyer les callbacks
        this.progressCallback = null;
        this.completeCallback = null;
        this.errorCallback = null;
        
        console.log('✅ Nettoyage terminé');
    }

    /**
     * Traduire les nœuds par ordre de priorité
     */
    private async translateNodesByPriority(targetLanguage: string): Promise<void> {
        // Grouper par priorité
        const nodesByPriority = new Map<number, ITranslatableNode[]>();
        for (const node of this.translatableNodes) {
            if (!nodesByPriority.has(node.priority)) {
                nodesByPriority.set(node.priority, []);
            }
            nodesByPriority.get(node.priority)!.push(node);
        }

        // Traiter par ordre de priorité (0 = haute priorité)
        const priorities = Array.from(nodesByPriority.keys()).sort((a, b) => a - b);
        
        for (const priority of priorities) {
            const nodes = nodesByPriority.get(priority)!;
            console.log(`🔄 Traduction de ${nodes.length} éléments de priorité ${priority}`);
            
            // Traiter par petits lots pour éviter de surcharger l'API
            const batchSize = priority === 0 ? 5 : 10; // Lots plus petits pour haute priorité
            
            for (let i = 0; i < nodes.length; i += batchSize) {
                const batch = nodes.slice(i, i + batchSize);
                await this.translateBatch(batch, targetLanguage);
                
                // Mettre à jour le progrès
                this.updateProgress();
                
                // Petite pause entre les lots
                if (i + batchSize < nodes.length) {
                    await this.delay(200);
                }
            }
        }
    }

    /**
     * Traduire un lot de nœuds
     */
    private async translateBatch(nodes: ITranslatableNode[], targetLanguage: string): Promise<void> {
        const translations = new Map<string, Promise<string>>();
        
        // Préparer les traductions (cache ou API)
        for (const node of nodes) {
            this.nodeStates.set(node.cacheKey, { status: 'translating', timestamp: Date.now() });
            
            // Vérifier le cache d'abord
            const cached = this.cache.get(node.cacheKey, this.originalLanguage, targetLanguage);
            if (cached) {
                translations.set(node.cacheKey, Promise.resolve(cached));
            } else {
                // Demander la traduction via l'API
                translations.set(
                    node.cacheKey, 
                    this.translationService.translateText(node.originalText, this.originalLanguage, targetLanguage)
                );
            }
        }

        // Appliquer les traductions
        for (const node of nodes) {
            try {
                const translationPromise = translations.get(node.cacheKey);
                if (!translationPromise) continue;
                
                const translatedText = await translationPromise;
                
                // Sauvegarder dans le cache
                this.cache.set(node.cacheKey, this.originalLanguage, targetLanguage, translatedText);
                
                // Appliquer dans le DOM
                this.domTranslator.applyTranslation(node, translatedText);
                
                this.nodeStates.set(node.cacheKey, { 
                    status: 'completed', 
                    timestamp: Date.now() 
                });
                
            } catch (error) {
                console.error(`❌ Erreur de traduction pour "${node.originalText}":`, error);
                this.nodeStates.set(node.cacheKey, { 
                    status: 'error', 
                    errorMessage: error instanceof Error ? error.message : String(error),
                    timestamp: Date.now()
                });
            }
        }
    }

    /**
     * Traduire de nouveaux nœuds ajoutés dynamiquement
     */
    private async translateNewNodes(newNodes: ITranslatableNode[]): Promise<void> {
        if (!this.currentLanguage || newNodes.length === 0) return;
        
        console.log(`🆕 Traduction de ${newNodes.length} nouveaux éléments`);
        
        // Ajouter aux nœuds existants
        this.translatableNodes.push(...newNodes);
        
        // Traduire immédiatement (haute priorité pour le nouveau contenu)
        for (const node of newNodes) {
            node.priority = 0; // Haute priorité pour le nouveau contenu
        }
        
        await this.translateNodesByPriority(this.currentLanguage);
    }

    /**
     * Mettre à jour le progrès et notifier
     */
    private updateProgress(): void {
        const status = this.getTranslationStatus();
        this.progressCallback?.(status.progress);
    }

    /**
     * Délai d'attente
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

/**
 * Factory pour créer un traducteur avec configuration par défaut
 */
export async function createPageTranslator(
    provider: ITranslationConfig['provider'] = 'libretranslate'
): Promise<PageTranslator> {
    const translator = new PageTranslator();
    const known = provider === 'mymemory' || provider === 'endpoint' ? provider : 'libretranslate';
    const config = getDefaultConfig(known);

    if (provider === 'endpoint') {
        config.provider = 'endpoint';
        config.apiUrl = pluginConfig.translateEndpoint;
        config.apiKey = pluginConfig.translateApiKey || undefined;
    }

    await translator.initialize(config);
    return translator;
}



