import { IPageScanner, ITranslatableNode } from '@/types/ITranslation';
import { 
    shouldExcludeElement, 
    getElementPriority, 
    TRANSLATABLE_ATTRIBUTES 
} from './TranslationConfig';

/**
 * Scanner de contenu de page pour identifier les éléments à traduire
 */
export class PageScanner implements IPageScanner {
    private mutationObserver: MutationObserver | null = null;
    private observerCallback: ((newNodes: ITranslatableNode[]) => void) | null = null;
    private scannedNodes: Set<Node> = new Set();

    scanPage(): ITranslatableNode[] {
        console.log('🔍 Scanning page content for translation...');
        this.scannedNodes.clear();
        
        const nodes: ITranslatableNode[] = [];
        
        // Scanner le body complet
        const bodyNodes = this.scanElement(document.body);
        nodes.push(...bodyNodes);
        
        console.log(`📊 Found ${nodes.length} translatable nodes`);
        
        // Trier par priorité (haute priorité en premier)
        nodes.sort((a, b) => a.priority - b.priority);
        
        return nodes;
    }

    scanElement(element: Element): ITranslatableNode[] {
        const nodes: ITranslatableNode[] = [];
        
        if (shouldExcludeElement(element)) {
            return nodes;
        }

        // Scanner les nœuds texte directs
        const textNodes = this.getDirectTextNodes(element);
        for (const textNode of textNodes) {
            const translatable = this.createTranslatableFromTextNode(textNode, element);
            if (translatable) {
                nodes.push(translatable);
            }
        }

        // Scanner les attributs traduisibles
        const attributeNodes = this.getTranslatableAttributes(element);
        nodes.push(...attributeNodes);

        // Scanner récursivement les enfants
        for (const child of Array.from(element.children)) {
            if (!shouldExcludeElement(child)) {
                const childNodes = this.scanElement(child);
                nodes.push(...childNodes);
            }
        }

        return nodes;
    }

    detectPageLanguage(): string {
        // Priorité 1: Attribut lang du HTML
        const htmlLang = document.documentElement.lang;
        if (htmlLang && htmlLang.length >= 2) {
            return htmlLang.toLowerCase().substring(0, 2);
        }

        // Priorité 2: Meta tag content-language
        const metaLang = document.querySelector('meta[http-equiv="content-language"]');
        if (metaLang) {
            const content = metaLang.getAttribute('content');
            if (content && content.length >= 2) {
                return content.toLowerCase().substring(0, 2);
            }
        }

        // Priorité 3: Meta tag og:locale
        const ogLocale = document.querySelector('meta[property="og:locale"]');
        if (ogLocale) {
            const content = ogLocale.getAttribute('content');
            if (content && content.length >= 2) {
                return content.toLowerCase().substring(0, 2);
            }
        }

        // Priorité 4: Analyse du contenu textuel
        const sampleText = this.getSampleText();
        if (sampleText) {
            return this.detectLanguageFromText(sampleText);
        }

        // Par défaut: anglais
        return 'en';
    }

    shouldExcludeElement(element: Element): boolean {
        return shouldExcludeElement(element);
    }

    observeChanges(callback: (newNodes: ITranslatableNode[]) => void): void {
        this.observerCallback = callback;
        
        this.mutationObserver = new MutationObserver((mutations) => {
            const newNodes: ITranslatableNode[] = [];
            
            for (const mutation of mutations) {
                if (mutation.type === 'childList') {
                    // Nouveaux nœuds ajoutés
                    for (const node of Array.from(mutation.addedNodes)) {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            const elementNodes = this.scanElement(node as Element);
                            newNodes.push(...elementNodes);
                        } else if (node.nodeType === Node.TEXT_NODE && node.parentElement) {
                            const translatable = this.createTranslatableFromTextNode(
                                node as Text, 
                                node.parentElement
                            );
                            if (translatable) {
                                newNodes.push(translatable);
                            }
                        }
                    }
                } else if (mutation.type === 'attributes') {
                    // Attributs modifiés
                    const target = mutation.target as Element;
                    if (mutation.attributeName && TRANSLATABLE_ATTRIBUTES.includes(mutation.attributeName)) {
                        const attributeNode = this.createTranslatableFromAttribute(
                            target, 
                            mutation.attributeName
                        );
                        if (attributeNode) {
                            newNodes.push(attributeNode);
                        }
                    }
                } else if (mutation.type === 'characterData') {
                    // Contenu textuel modifié
                    const textNode = mutation.target as Text;
                    if (textNode.parentElement) {
                        const translatable = this.createTranslatableFromTextNode(
                            textNode, 
                            textNode.parentElement
                        );
                        if (translatable) {
                            newNodes.push(translatable);
                        }
                    }
                }
            }
            
            if (newNodes.length > 0) {
                console.log(`🔄 Detected ${newNodes.length} new translatable nodes`);
                callback(newNodes);
            }
        });

        this.mutationObserver.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: TRANSLATABLE_ATTRIBUTES,
            characterData: true
        });

        console.log('👀 Started observing DOM changes for translation');
    }

    stopObserving(): void {
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
            this.mutationObserver = null;
            this.observerCallback = null;
            console.log('🛑 Stopped observing DOM changes');
        }
    }

    /**
     * Obtenir les nœuds texte directs d'un élément (sans descendre dans les enfants)
     */
    private getDirectTextNodes(element: Element): Text[] {
        const textNodes: Text[] = [];
        
        for (const child of Array.from(element.childNodes)) {
            if (child.nodeType === Node.TEXT_NODE) {
                const text = (child as Text).textContent?.trim();
                if (text && text.length > 0) {
                    textNodes.push(child as Text);
                }
            }
        }
        
        return textNodes;
    }

    /**
     * Créer un nœud traduisible depuis un nœud texte
     */
    private createTranslatableFromTextNode(textNode: Text, parentElement: Element): ITranslatableNode | null {
        if (this.scannedNodes.has(textNode)) {
            return null; // Déjà scanné
        }
        
        const text = textNode.textContent?.trim();
        if (!text || text.length === 0) {
            return null;
        }

        // Vérifier si le texte contient du contenu traduisible
        if (!this.isTranslatableText(text)) {
            return null;
        }

        this.scannedNodes.add(textNode);

        return {
            element: parentElement,
            contentType: 'text',
            originalText: text,
            cacheKey: this.generateCacheKey(text),
            priority: getElementPriority(parentElement)
        };
    }

    /**
     * Obtenir les attributs traduisibles d'un élément
     */
    private getTranslatableAttributes(element: Element): ITranslatableNode[] {
        const nodes: ITranslatableNode[] = [];
        
        for (const attrName of TRANSLATABLE_ATTRIBUTES) {
            const attrValue = element.getAttribute(attrName);
            if (attrValue && attrValue.trim().length > 0) {
                const translatable = this.createTranslatableFromAttribute(element, attrName);
                if (translatable) {
                    nodes.push(translatable);
                }
            }
        }
        
        return nodes;
    }

    /**
     * Créer un nœud traduisible depuis un attribut
     */
    private createTranslatableFromAttribute(element: Element, attributeName: string): ITranslatableNode | null {
        const value = element.getAttribute(attributeName);
        if (!value || !value.trim()) {
            return null;
        }

        const text = value.trim();
        if (!this.isTranslatableText(text)) {
            return null;
        }

        return {
            element,
            contentType: 'attribute',
            attributeName,
            originalText: text,
            cacheKey: this.generateCacheKey(text),
            priority: getElementPriority(element) + 1 // Priorité légèrement plus basse pour les attributs
        };
    }

    /**
     * Vérifier si un texte est traduisible
     */
    private isTranslatableText(text: string): boolean {
        // Ignorer le texte trop court
        if (text.length < 2) {
            return false;
        }

        // Ignorer les nombres purs
        if (/^\d+(\.\d+)?$/.test(text)) {
            return false;
        }

        // Ignorer les URLs
        if (/^https?:\/\//.test(text)) {
            return false;
        }

        // Ignorer les emails
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
            return false;
        }

        // Ignorer le code/identifiants techniques
        if (/^[A-Z0-9_-]+$/.test(text) && text.length > 10) {
            return false;
        }

        // Ignorer les caractères spéciaux uniquement
        if (/^[^\w\s]+$/.test(text)) {
            return false;
        }

        // Doit contenir au moins quelques lettres
        const letterCount = (text.match(/[a-zA-ZÀ-ÿ]/g) || []).length;
        if (letterCount < 2) {
            return false;
        }

        return true;
    }

    /**
     * Générer une clé de cache pour un texte
     */
    private generateCacheKey(text: string): string {
        // Normaliser le texte et créer un hash simple
        const normalized = text.toLowerCase().trim();
        let hash = 0;
        for (let i = 0; i < normalized.length; i++) {
            const char = normalized.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convertir en entier 32 bits
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * Obtenir un échantillon de texte pour la détection de langue
     */
    private getSampleText(): string {
        const textNodes: string[] = [];
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: (node) => {
                    const parent = node.parentElement;
                    if (!parent || shouldExcludeElement(parent)) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    
                    const text = node.textContent?.trim();
                    if (!text || text.length < 10) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    
                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        let node;
        let totalLength = 0;
        const maxLength = 1000; // Limiter l'échantillon

        while ((node = walker.nextNode()) && totalLength < maxLength) {
            const text = node.textContent?.trim();
            if (text) {
                textNodes.push(text);
                totalLength += text.length;
            }
        }

        return textNodes.join(' ').substring(0, maxLength);
    }

    /**
     * Détection simple de langue basée sur des patterns
     */
    private detectLanguageFromText(text: string): string {
        const patterns: Record<string, RegExp[]> = {
            'fr': [
                /\b(le|la|les|un|une|des|et|ou|de|du|dans|sur|avec|pour|par|ce|cette|ces|qui|que|dont|où)\b/gi,
                /\b(français|france|bonjour|merci|oui|non|très|aussi|mais|tout|tous|toute|toutes)\b/gi
            ],
            'es': [
                /\b(el|la|los|las|un|una|y|o|de|del|en|con|por|para|este|esta|estos|que|se|no)\b/gi,
                /\b(español|españa|hola|gracias|sí|no|muy|también|pero|todo|todos|toda|todas)\b/gi
            ],
            'de': [
                /\b(der|die|das|ein|eine|und|oder|von|in|mit|für|durch|dieser|diese|nicht|ist|sind)\b/gi,
                /\b(deutsch|deutschland|hallo|danke|ja|nein|sehr|auch|aber|alle|alles)\b/gi
            ],
            'it': [
                /\b(il|la|lo|gli|le|un|una|e|o|di|del|in|con|per|da|questo|questa|che|non|è)\b/gi,
                /\b(italiano|italia|ciao|grazie|sì|no|molto|anche|ma|tutto|tutti|tutta|tutte)\b/gi
            ],
            'pt': [
                /\b(o|a|os|as|um|uma|e|ou|de|do|da|em|com|para|por|este|esta|estes|que|não|é)\b/gi,
                /\b(português|brasil|olá|obrigado|sim|não|muito|também|mas|todo|todos|toda|todas)\b/gi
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
            
            // Normaliser le score par la longueur du texte
            const normalizedScore = score / (text.length / 100);
            
            if (normalizedScore > bestScore) {
                bestScore = normalizedScore;
                bestMatch = lang;
            }
        }

        return bestScore > 0.5 ? bestMatch : 'en'; // Seuil minimum pour la confiance
    }

    /**
     * Nettoyer les ressources
     */
    dispose(): void {
        this.stopObserving();
        this.scannedNodes.clear();
        this.observerCallback = null;
    }
}



