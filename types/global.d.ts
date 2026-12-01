// Configuration posée par la page hôte avant le script.
interface Window {
    PrismeConfig?: Record<string, unknown>;
    /** Ancien nom, toujours lu pour les intégrations de Sienna. */
    SiennaConfig?: Record<string, unknown>;
}
