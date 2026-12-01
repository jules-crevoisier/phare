import { IDOMTranslator, ITranslatableNode } from '@/types/ITranslation';

/**
 * Gestionnaire pour appliquer et restaurer les traductions dans le DOM
 */
export class DOMTranslator implements IDOMTranslator {
    private originalContent: Map<string, string> = new Map();
    private translatedNodes: Set<string> = new Set();

    applyTranslation(node: ITranslatableNode, translatedText: string): void {
        const nodeKey = this.getNodeKey(node);
        
        // Sauvegarder le contenu original si pas déjà fait
        if (!this.originalContent.has(nodeKey)) {
            this.originalContent.set(nodeKey, node.originalText);
        }

        try {
            switch (node.contentType) {
                case 'text':
                    this.applyTextTranslation(node, translatedText);
                    break;
                case 'attribute':
                    this.applyAttributeTranslation(node, translatedText);
                    break;
                case 'placeholder':
                    this.applyPlaceholderTranslation(node, translatedText);
                    break;
                default:
                    console.warn(`⚠️ Type de contenu non supporté: ${node.contentType}`);
                    return;
            }

            this.translatedNodes.add(nodeKey);
            
            // Marquer l'élément comme traduit pour le debugging
            if (!node.element.hasAttribute('data-sienna-translated')) {
                node.element.setAttribute('data-sienna-translated', 'true');
            }

        } catch (error) {
            console.error('❌ Erreur lors de l\'application de la traduction:', error, node);
        }
    }

    restoreOriginal(node: ITranslatableNode): void {
        const nodeKey = this.getNodeKey(node);
        const originalText = this.originalContent.get(nodeKey);
        
        if (!originalText) {
            console.warn('⚠️ Contenu original non trouvé pour:', nodeKey);
            return;
        }

        try {
            switch (node.contentType) {
                case 'text':
                    this.restoreTextContent(node, originalText);
                    break;
                case 'attribute':
                    this.restoreAttributeContent(node, originalText);
                    break;
                case 'placeholder':
                    this.restorePlaceholderContent(node, originalText);
                    break;
            }

            this.translatedNodes.delete(nodeKey);
            
            // Retirer le marqueur de traduction si plus de contenu traduit
            if (!this.hasTranslatedContent(node.element)) {
                node.element.removeAttribute('data-sienna-translated');
            }

        } catch (error) {
            console.error('❌ Erreur lors de la restauration:', error, node);
        }
    }

    restoreAllOriginal(): void {
        console.log(`🔄 Restauration de ${this.translatedNodes.size} éléments traduits...`);
        
        // Créer une copie de la liste pour éviter les modifications concurrentes
        const nodesToRestore = Array.from(this.translatedNodes);
        
        for (const nodeKey of nodesToRestore) {
            const originalText = this.originalContent.get(nodeKey);
            if (originalText) {
                // Reconstruire le node depuis la clé pour la restauration
                const node = this.reconstructNodeFromKey(nodeKey);
                if (node) {
                    this.restoreOriginal(node);
                }
            }
        }

        // Nettoyer tous les marqueurs de traduction
        const translatedElements = document.querySelectorAll('[data-sienna-translated]');
        for (const element of translatedElements) {
            element.removeAttribute('data-sienna-translated');
        }

        console.log('✅ Restauration terminée');
    }

    isTranslated(node: ITranslatableNode): boolean {
        const nodeKey = this.getNodeKey(node);
        return this.translatedNodes.has(nodeKey);
    }

    getCurrentText(node: ITranslatableNode): string {
        switch (node.contentType) {
            case 'text':
                return this.getTextContent(node);
            case 'attribute':
                return node.element.getAttribute(node.attributeName!) || '';
            case 'placeholder':
                return (node.element as HTMLInputElement).placeholder || '';
            default:
                return '';
        }
    }

    /**
     * Obtenir des statistiques sur les traductions appliquées
     */
    getStats(): {
        totalTranslated: number;
        originalContentSize: number;
        translatedElements: number;
    } {
        const translatedElements = document.querySelectorAll('[data-sienna-translated]').length;
        
        return {
            totalTranslated: this.translatedNodes.size,
            originalContentSize: this.originalContent.size,
            translatedElements
        };
    }

    /**
     * Appliquer une traduction textuelle
     */
    private applyTextTranslation(node: ITranslatableNode, translatedText: string): void {
        const textNodes = this.findTextNodes(node.element, node.originalText);
        
        for (const textNode of textNodes) {
            if (textNode.textContent?.trim() === node.originalText) {
                textNode.textContent = translatedText;
                break; // Appliquer seulement au premier match exact
            }
        }
    }

    /**
     * Appliquer une traduction d'attribut
     */
    private applyAttributeTranslation(node: ITranslatableNode, translatedText: string): void {
        if (!node.attributeName) {
            throw new Error('Nom d\'attribut manquant pour la traduction d\'attribut');
        }
        
        node.element.setAttribute(node.attributeName, translatedText);
    }

    /**
     * Appliquer une traduction de placeholder
     */
    private applyPlaceholderTranslation(node: ITranslatableNode, translatedText: string): void {
        const input = node.element as HTMLInputElement | HTMLTextAreaElement;
        if ('placeholder' in input) {
            input.placeholder = translatedText;
        }
    }

    /**
     * Restaurer le contenu textuel original
     */
    private restoreTextContent(node: ITranslatableNode, originalText: string): void {
        const textNodes = this.findTextNodes(node.element);
        
        for (const textNode of textNodes) {
            const currentText = textNode.textContent?.trim();
            if (currentText && currentText !== originalText) {
                // Vérifier si c'est probablement notre traduction
                if (this.isLikelyTranslatedContent(currentText, originalText)) {
                    textNode.textContent = originalText;
                    break;
                }
            }
        }
    }

    /**
     * Restaurer le contenu d'attribut original
     */
    private restoreAttributeContent(node: ITranslatableNode, originalText: string): void {
        if (node.attributeName) {
            node.element.setAttribute(node.attributeName, originalText);
        }
    }

    /**
     * Restaurer le placeholder original
     */
    private restorePlaceholderContent(node: ITranslatableNode, originalText: string): void {
        const input = node.element as HTMLInputElement | HTMLTextAreaElement;
        if ('placeholder' in input) {
            input.placeholder = originalText;
        }
    }

    /**
     * Obtenir le contenu textuel d'un nœud
     */
    private getTextContent(node: ITranslatableNode): string {
        const textNodes = this.findTextNodes(node.element);
        return textNodes.map(tn => tn.textContent?.trim()).filter(Boolean).join(' ');
    }

    /**
     * Trouver les nœuds texte dans un élément
     */
    private findTextNodes(element: Element, targetText?: string): Text[] {
        const textNodes: Text[] = [];
        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: (node) => {
                    const text = node.textContent?.trim();
                    if (!text) return NodeFilter.FILTER_REJECT;
                    
                    if (targetText) {
                        return text === targetText ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
                    }
                    
                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        let node;
        while ((node = walker.nextNode())) {
            textNodes.push(node as Text);
        }

        return textNodes;
    }

    /**
     * Générer une clé unique pour un nœud traduisible
     */
    private getNodeKey(node: ITranslatableNode): string {
        const elementPath = this.getElementPath(node.element);
        const contentType = node.contentType;
        const attribute = node.attributeName || '';
        const textHash = this.hashText(node.originalText);
        
        return `${elementPath}:${contentType}:${attribute}:${textHash}`;
    }

    /**
     * Obtenir un chemin unique pour un élément
     */
    private getElementPath(element: Element): string {
        const path: string[] = [];
        let current: Element | null = element;
        
        while (current && current !== document.body) {
            let selector = current.tagName.toLowerCase();
            
            // Ajouter l'ID si présent
            if (current.id) {
                selector += `#${current.id}`;
            }
            
            // Ajouter les classes importantes (non-Sienna)
            const classes = Array.from(current.classList)
                .filter(cls => !cls.startsWith('asw-'))
                .slice(0, 2); // Limiter à 2 classes max
            if (classes.length > 0) {
                selector += `.${classes.join('.')}`;
            }
            
            // Ajouter l'index si nécessaire pour l'unicité
            if (!current.id) {
                const siblings = Array.from(current.parentElement?.children || [])
                    .filter(sibling => sibling.tagName === current!.tagName);
                if (siblings.length > 1) {
                    const index = siblings.indexOf(current);
                    selector += `:nth-of-type(${index + 1})`;
                }
            }
            
            path.unshift(selector);
            current = current.parentElement;
        }
        
        return path.join(' > ');
    }

    /**
     * Créer un hash simple d'un texte
     */
    private hashText(text: string): string {
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            const char = text.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * Reconstruire un nœud depuis sa clé (pour la restauration)
     */
    private reconstructNodeFromKey(nodeKey: string): ITranslatableNode | null {
        const parts = nodeKey.split(':');
        if (parts.length !== 4) return null;
        
        const [elementPath, contentType, attributeName, textHash] = parts;
        
        try {
            const element = document.querySelector(elementPath);
            if (!element) return null;
            
            const originalText = this.originalContent.get(nodeKey);
            if (!originalText) return null;
            
            return {
                element,
                contentType: contentType as any,
                attributeName: attributeName || undefined,
                originalText,
                cacheKey: textHash,
                priority: 1 // Priorité par défaut pour la restauration
            };
        } catch (error) {
            console.warn('⚠️ Impossible de reconstruire le nœud:', nodeKey, error);
            return null;
        }
    }

    /**
     * Vérifier si un élément a du contenu traduit
     */
    private hasTranslatedContent(element: Element): boolean {
        for (const nodeKey of this.translatedNodes) {
            if (nodeKey.startsWith(this.getElementPath(element))) {
                return true;
            }
        }
        return false;
    }

    /**
     * Vérifier si un contenu est probablement une traduction
     */
    private isLikelyTranslatedContent(currentText: string, originalText: string): boolean {
        // Si les textes sont identiques, ce n'est pas une traduction
        if (currentText === originalText) {
            return false;
        }
        
        // Si les longueurs sont très différentes, c'est probablement une traduction
        const lengthRatio = currentText.length / originalText.length;
        if (lengthRatio < 0.3 || lengthRatio > 3) {
            return true;
        }
        
        // Vérifier la similarité des caractères (très basique)
        const originalChars = new Set(originalText.toLowerCase());
        const currentChars = new Set(currentText.toLowerCase());
        const commonChars = new Set([...originalChars].filter(c => currentChars.has(c)));
        const similarity = commonChars.size / Math.max(originalChars.size, currentChars.size);
        
        // Si la similarité est faible, c'est probablement une traduction
        return similarity < 0.5;
    }

    /**
     * Nettoyer les ressources
     */
    dispose(): void {
        this.restoreAllOriginal();
        this.originalContent.clear();
        this.translatedNodes.clear();
    }
}



