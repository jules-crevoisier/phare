import { ITranslationCache } from '@/types/ITranslation';

/**
 * Interface pour une entrée de cache
 */
interface ICacheEntry {
    translation: string;
    timestamp: number;
    hits: number;
}

/**
 * Cache de traductions avec gestion de la persistance et des statistiques
 */
export class TranslationCache implements ITranslationCache {
    private cache: Map<string, ICacheEntry> = new Map();
    private maxSize: number;
    private maxAge: number; // en millisecondes
    private hitCount = 0;
    private missCount = 0;
    private storageKey = 'sienna-translation-cache';

    constructor(maxSize = 1000, maxAgeHours = 24) {
        this.maxSize = maxSize;
        this.maxAge = maxAgeHours * 60 * 60 * 1000; // Convertir en millisecondes
        this.loadFromStorage();
        
        // Nettoyer le cache périodiquement
        setInterval(() => this.cleanup(), 60 * 60 * 1000); // Toutes les heures
    }

    get(key: string, fromLang: string, toLang: string): string | null {
        const cacheKey = this.generateCacheKey(key, fromLang, toLang);
        const entry = this.cache.get(cacheKey);

        if (!entry) {
            this.missCount++;
            return null;
        }

        // Vérifier si l'entrée n'est pas expirée
        if (Date.now() - entry.timestamp > this.maxAge) {
            this.cache.delete(cacheKey);
            this.missCount++;
            return null;
        }

        // Incrémenter le compteur de hits
        entry.hits++;
        this.hitCount++;
        
        return entry.translation;
    }

    set(key: string, fromLang: string, toLang: string, translation: string): void {
        const cacheKey = this.generateCacheKey(key, fromLang, toLang);
        
        // Vérifier si on dépasse la taille maximale
        if (this.cache.size >= this.maxSize && !this.cache.has(cacheKey)) {
            this.evictLeastUsed();
        }

        this.cache.set(cacheKey, {
            translation,
            timestamp: Date.now(),
            hits: 0
        });

        // Sauvegarder en localStorage de temps en temps
        if (this.cache.size % 10 === 0) {
            this.saveToStorage();
        }
    }

    has(key: string, fromLang: string, toLang: string): boolean {
        const cacheKey = this.generateCacheKey(key, fromLang, toLang);
        const entry = this.cache.get(cacheKey);
        
        if (!entry) return false;
        
        // Vérifier si l'entrée n'est pas expirée
        if (Date.now() - entry.timestamp > this.maxAge) {
            this.cache.delete(cacheKey);
            return false;
        }
        
        return true;
    }

    clear(filter?: { language?: string; olderThan?: number }): void {
        if (!filter) {
            this.cache.clear();
            this.hitCount = 0;
            this.missCount = 0;
            this.saveToStorage();
            return;
        }

        const keysToDelete: string[] = [];
        const now = Date.now();

        for (const [key, entry] of this.cache.entries()) {
            let shouldDelete = false;

            // Filtrer par langue
            if (filter.language) {
                const [, fromLang, toLang] = this.parseCacheKey(key);
                if (fromLang === filter.language || toLang === filter.language) {
                    shouldDelete = true;
                }
            }

            // Filtrer par âge
            if (filter.olderThan) {
                const ageMs = filter.olderThan * 60 * 60 * 1000; // Convertir heures en ms
                if (now - entry.timestamp > ageMs) {
                    shouldDelete = true;
                }
            }

            if (shouldDelete) {
                keysToDelete.push(key);
            }
        }

        for (const key of keysToDelete) {
            this.cache.delete(key);
        }

        this.saveToStorage();
    }

    getStats(): { size: number; hitRate: number } {
        const totalRequests = this.hitCount + this.missCount;
        const hitRate = totalRequests > 0 ? (this.hitCount / totalRequests) * 100 : 0;
        
        return {
            size: this.cache.size,
            hitRate: Math.round(hitRate * 100) / 100 // Arrondir à 2 décimales
        };
    }

    /**
     * Obtenir des statistiques détaillées du cache
     */
    getDetailedStats(): {
        size: number;
        maxSize: number;
        hitRate: number;
        hitCount: number;
        missCount: number;
        oldestEntry: number;
        newestEntry: number;
        averageHits: number;
        memoryUsage: string;
    } {
        const stats = this.getStats();
        let oldestTimestamp = Date.now();
        let newestTimestamp = 0;
        let totalHits = 0;

        for (const entry of this.cache.values()) {
            if (entry.timestamp < oldestTimestamp) oldestTimestamp = entry.timestamp;
            if (entry.timestamp > newestTimestamp) newestTimestamp = entry.timestamp;
            totalHits += entry.hits;
        }

        // Estimation de l'utilisation mémoire
        const estimatedSize = Array.from(this.cache.entries())
            .reduce((size, [key, entry]) => {
                return size + key.length * 2 + entry.translation.length * 2 + 32; // Approximation
            }, 0);

        return {
            ...stats,
            maxSize: this.maxSize,
            hitCount: this.hitCount,
            missCount: this.missCount,
            oldestEntry: oldestTimestamp,
            newestEntry: newestTimestamp,
            averageHits: this.cache.size > 0 ? totalHits / this.cache.size : 0,
            memoryUsage: this.formatBytes(estimatedSize)
        };
    }

    /**
     * Générer une clé de cache unique
     */
    private generateCacheKey(text: string, fromLang: string, toLang: string): string {
        // Normaliser le texte pour le cache (supprimer espaces en trop, casse)
        const normalizedText = text.trim().toLowerCase();
        
        // Créer un hash simple du texte pour économiser l'espace
        const textHash = this.simpleHash(normalizedText);
        
        return `${textHash}:${fromLang}:${toLang}`;
    }

    /**
     * Parser une clé de cache
     */
    private parseCacheKey(key: string): [string, string, string] {
        const parts = key.split(':');
        return [parts[0], parts[1], parts[2]];
    }

    /**
     * Créer un hash simple d'un texte
     */
    private simpleHash(text: string): string {
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            const char = text.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convertir en entier 32 bits
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * Éviction des entrées les moins utilisées (LRU)
     */
    private evictLeastUsed(): void {
        let leastUsedKey = '';
        let leastHits = Infinity;
        let oldestTimestamp = Date.now();

        for (const [key, entry] of this.cache.entries()) {
            // Prioriser les entrées avec moins de hits et plus anciennes
            const score = entry.hits + (Date.now() - entry.timestamp) / (60 * 60 * 1000); // Bonus pour l'âge
            if (score < leastHits) {
                leastHits = score;
                leastUsedKey = key;
                oldestTimestamp = entry.timestamp;
            }
        }

        if (leastUsedKey) {
            this.cache.delete(leastUsedKey);
        }
    }

    /**
     * Nettoyer les entrées expirées
     */
    private cleanup(): void {
        const now = Date.now();
        const keysToDelete: string[] = [];

        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > this.maxAge) {
                keysToDelete.push(key);
            }
        }

        for (const key of keysToDelete) {
            this.cache.delete(key);
        }

        if (keysToDelete.length > 0) {
            console.log(`🧹 Cache nettoyé: ${keysToDelete.length} entrées expirées supprimées`);
            this.saveToStorage();
        }
    }

    /**
     * Sauvegarder le cache dans localStorage
     */
    private saveToStorage(): void {
        try {
            const cacheData = Array.from(this.cache.entries());
            const data = {
                cache: cacheData,
                hitCount: this.hitCount,
                missCount: this.missCount,
                timestamp: Date.now()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.warn('⚠️ Impossible de sauvegarder le cache de traduction:', error);
        }
    }

    /**
     * Charger le cache depuis localStorage
     */
    private loadFromStorage(): void {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (!stored) return;

            const data = JSON.parse(stored);
            if (!data.cache || !Array.isArray(data.cache)) return;

            // Vérifier que les données ne sont pas trop anciennes
            const maxStorageAge = 7 * 24 * 60 * 60 * 1000; // 7 jours
            if (Date.now() - data.timestamp > maxStorageAge) {
                localStorage.removeItem(this.storageKey);
                return;
            }

            this.cache = new Map(data.cache);
            this.hitCount = data.hitCount || 0;
            this.missCount = data.missCount || 0;

            console.log(`📥 Cache de traduction chargé: ${this.cache.size} entrées`);
        } catch (error) {
            console.warn('⚠️ Impossible de charger le cache de traduction:', error);
            localStorage.removeItem(this.storageKey);
        }
    }

    /**
     * Formater les bytes en format lisible
     */
    private formatBytes(bytes: number): string {
        const units = ['B', 'KB', 'MB', 'GB'];
        let size = bytes;
        let unitIndex = 0;

        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }

        return `${Math.round(size * 100) / 100} ${units[unitIndex]}`;
    }

    /**
     * Nettoyer les ressources
     */
    dispose(): void {
        this.saveToStorage();
        this.cache.clear();
    }
}



