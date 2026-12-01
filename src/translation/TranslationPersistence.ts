import { ITranslationPersistence, ISiteTranslationSettings } from '@/types/ITranslation';

/**
 * Gestionnaire de persistance pour les paramètres de traduction par site
 */
export class TranslationPersistence implements ITranslationPersistence {
    private storageKey = 'sienna-site-translations';
    private cache: Map<string, ISiteTranslationSettings> = new Map();
    private initialized = false;

    constructor() {
        this.initialize();
    }

    saveSettings(domain: string, settings: ISiteTranslationSettings): void {
        if (!this.initialized) {
            this.initialize();
        }

        settings.lastUsed = Date.now();
        this.cache.set(domain, settings);
        this.saveToStorage();
        
        console.log(`💾 Paramètres sauvegardés pour ${domain}:`, settings);
    }

    loadSettings(domain: string): ISiteTranslationSettings | null {
        if (!this.initialized) {
            this.initialize();
        }

        const settings = this.cache.get(domain);
        if (settings) {
            console.log(`📥 Paramètres chargés pour ${domain}:`, settings);
        }
        
        return settings || null;
    }

    getAllSites(): ISiteTranslationSettings[] {
        if (!this.initialized) {
            this.initialize();
        }

        return Array.from(this.cache.values())
            .sort((a, b) => b.lastUsed - a.lastUsed); // Tri par dernière utilisation
    }

    removeSettings(domain: string): void {
        if (!this.initialized) {
            this.initialize();
        }

        const removed = this.cache.delete(domain);
        if (removed) {
            this.saveToStorage();
            console.log(`🗑️ Paramètres supprimés pour ${domain}`);
        }
    }

    cleanup(olderThanDays: number): void {
        if (!this.initialized) {
            this.initialize();
        }

        const cutoffTime = Date.now() - (olderThanDays * 24 * 60 * 60 * 1000);
        const domainsToRemove: string[] = [];
        
        for (const [domain, settings] of this.cache.entries()) {
            if (settings.lastUsed < cutoffTime) {
                domainsToRemove.push(domain);
            }
        }

        let removedCount = 0;
        for (const domain of domainsToRemove) {
            this.cache.delete(domain);
            removedCount++;
        }

        if (removedCount > 0) {
            this.saveToStorage();
            console.log(`🧹 Nettoyage terminé: ${removedCount} sites supprimés`);
        }
    }

    /**
     * Obtenir les paramètres pour le domaine actuel
     */
    getCurrentSiteSettings(): ISiteTranslationSettings | null {
        const domain = this.getCurrentDomain();
        return this.loadSettings(domain);
    }

    /**
     * Sauvegarder les paramètres pour le domaine actuel
     */
    saveCurrentSiteSettings(settings: Partial<ISiteTranslationSettings>): void {
        const domain = this.getCurrentDomain();
        const existingSettings = this.loadSettings(domain);
        
        const newSettings: ISiteTranslationSettings = {
            domain,
            preferredLanguage: settings.preferredLanguage || 'en',
            originalLanguage: settings.originalLanguage || 'en',
            lastUsed: Date.now(),
            sitePreferences: {
                ...existingSettings?.sitePreferences,
                ...settings.sitePreferences
            }
        };

        this.saveSettings(domain, newSettings);
    }

    /**
     * Obtenir les statistiques de persistance
     */
    getStats(): {
        totalSites: number;
        recentlyUsed: number; // Sites utilisés dans les 7 derniers jours
        storageSize: string;
        oldestSite: string | null;
        newestSite: string | null;
    } {
        if (!this.initialized) {
            this.initialize();
        }

        const now = Date.now();
        const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);
        
        let recentlyUsed = 0;
        let oldestTime = now;
        let newestTime = 0;
        let oldestSite: string | null = null;
        let newestSite: string | null = null;

        for (const [domain, settings] of this.cache.entries()) {
            if (settings.lastUsed > sevenDaysAgo) {
                recentlyUsed++;
            }
            
            if (settings.lastUsed < oldestTime) {
                oldestTime = settings.lastUsed;
                oldestSite = domain;
            }
            
            if (settings.lastUsed > newestTime) {
                newestTime = settings.lastUsed;
                newestSite = domain;
            }
        }

        // Estimation de la taille de stockage
        const dataString = JSON.stringify(Array.from(this.cache.entries()));
        const storageSize = this.formatBytes(dataString.length * 2); // Approximation UTF-16

        return {
            totalSites: this.cache.size,
            recentlyUsed,
            storageSize,
            oldestSite,
            newestSite
        };
    }

    /**
     * Exporter les paramètres (pour sauvegarde/debug)
     */
    exportSettings(): string {
        if (!this.initialized) {
            this.initialize();
        }

        const data = {
            version: '1.0',
            timestamp: Date.now(),
            sites: Array.from(this.cache.entries())
        };

        return JSON.stringify(data, null, 2);
    }

    /**
     * Importer des paramètres (pour restauration)
     */
    importSettings(jsonData: string): void {
        try {
            const data = JSON.parse(jsonData);
            
            if (!data.sites || !Array.isArray(data.sites)) {
                throw new Error('Format de données invalide');
            }

            // Vérifier la version si nécessaire
            if (data.version && data.version !== '1.0') {
                console.warn(`⚠️ Version de données non supportée: ${data.version}`);
            }

            // Importer les sites
            let importedCount = 0;
            for (const [domain, settings] of data.sites) {
                if (typeof domain === 'string' && settings && typeof settings === 'object') {
                    this.cache.set(domain, settings as ISiteTranslationSettings);
                    importedCount++;
                }
            }

            this.saveToStorage();
            console.log(`📥 Import terminé: ${importedCount} sites importés`);

        } catch (error) {
            console.error('❌ Erreur lors de l\'import:', error);
            throw new Error('Impossible d\'importer les paramètres: format invalide');
        }
    }

    /**
     * Initialiser le gestionnaire de persistance
     */
    private initialize(): void {
        if (this.initialized) return;

        try {
            this.loadFromStorage();
            this.initialized = true;
            
            // Nettoyer automatiquement les anciens paramètres (90 jours)
            this.cleanup(90);
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de la persistance:', error);
            this.cache.clear();
            this.initialized = true;
        }
    }

    /**
     * Obtenir le domaine actuel
     */
    private getCurrentDomain(): string {
        return window.location.hostname.toLowerCase();
    }

    /**
     * Sauvegarder dans localStorage
     */
    private saveToStorage(): void {
        try {
            const data = Array.from(this.cache.entries());
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('❌ Impossible de sauvegarder les paramètres de site:', error);
            
            // Essayer de libérer de l'espace en supprimant les anciens paramètres
            this.cleanup(30); // Nettoyer les paramètres de plus de 30 jours
            
            try {
                const data = Array.from(this.cache.entries());
                localStorage.setItem(this.storageKey, JSON.stringify(data));
                console.log('✅ Sauvegarde réussie après nettoyage');
            } catch (retryError) {
                console.error('❌ Impossible de sauvegarder même après nettoyage:', retryError);
            }
        }
    }

    /**
     * Charger depuis localStorage
     */
    private loadFromStorage(): void {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (!stored) return;

            const data = JSON.parse(stored);
            if (!Array.isArray(data)) {
                console.warn('⚠️ Format de données invalide dans localStorage');
                return;
            }

            this.cache = new Map(data);
            console.log(`📥 Paramètres de ${this.cache.size} sites chargés`);

        } catch (error) {
            console.error('❌ Erreur lors du chargement des paramètres:', error);
            localStorage.removeItem(this.storageKey);
        }
    }

    /**
     * Formater les bytes en format lisible
     */
    private formatBytes(bytes: number): string {
        const units = ['B', 'KB', 'MB'];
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
        if (this.initialized) {
            this.saveToStorage();
        }
        this.cache.clear();
        this.initialized = false;
    }
}



