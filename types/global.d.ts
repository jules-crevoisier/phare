// Configuration posée par la page hôte avant le script.
interface Window {
    PhareConfig?: Record<string, unknown>;
    /** Anciens noms, toujours lus pour les intégrations existantes. */
    PrismeConfig?: Record<string, unknown>;
    SiennaConfig?: Record<string, unknown>;
}
