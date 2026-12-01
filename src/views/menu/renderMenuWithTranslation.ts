import { $menu } from "./menu";
import { LANGUAGES, ILanguage } from "../../i18n/Languages";
import { userSettings } from "../../globals/userSettings";
import { pluginConfig } from "../../globals/pluginConfig";
import { updateWidgetPosition } from "../widget/widget";
import { t } from "../../i18n/translate";
import { 
    changeLanguage, 
    setPageTranslationEnabled, 
    getPageTranslationStatus,
    restoreOriginalPage 
} from "../../i18n/changeLanguageWithPageTranslation";

// Function to get translated label
function getTranslatedLabel(el: Element, defaultValue: string): string {
    const key = el.getAttribute("data-translate") || defaultValue;

    if (!el.hasAttribute("data-translate") && defaultValue) {
        el.setAttribute("data-translate", key);
    }

    return t(key);
}

export default function renderMenuWithTranslation() {
    console.log('🎨 Rendering menu with translation features...');

    // *** Language Selection ***
    const $lang = $menu.querySelector("#asw-language") as HTMLSelectElement;
    if (!$lang) {
        console.error('❌ Language selector not found');
        return;
    }

    const langOptions = LANGUAGES.map((lang: ILanguage) => 
        `<option value="${lang.code}">${lang.label}</option>`
    ).join('');
    $lang.innerHTML = langOptions;
    $lang.value = userSettings.lang;

    $lang.addEventListener("change", async (event) => {
        const target = event.target as HTMLSelectElement;
        const newLang = target.value;
        const translatePageEnabled = getTranslatePageSetting();
        
        console.log(`🌍 Language changed to: ${newLang}, Page translation: ${translatePageEnabled}`);
        
        try {
            await changeLanguage(newLang, translatePageEnabled);
        } catch (error) {
            console.error('❌ Error changing language:', error);
            showTranslationError('Failed to change language');
        }
    });

    // *** Page Translation Toggle ***
    const $translatePageToggle = $menu.querySelector("#asw-translate-page") as HTMLInputElement;
    if ($translatePageToggle) {
        // Charger l'état sauvegardé
        const savedSetting = localStorage.getItem('sienna-translate-page-enabled');
        const isEnabled = savedSetting !== null ? savedSetting === 'true' : true; // Activé par défaut
        
        $translatePageToggle.checked = isEnabled;
        setPageTranslationEnabled(isEnabled);

        $translatePageToggle.addEventListener("change", (event) => {
            const target = event.target as HTMLInputElement;
            const enabled = target.checked;
            
            console.log(`🔧 Page translation ${enabled ? 'enabled' : 'disabled'}`);
            
            // Sauvegarder le paramètre
            localStorage.setItem('sienna-translate-page-enabled', enabled.toString());
            setPageTranslationEnabled(enabled);
            
            // Si désactivé, restaurer la page originale
            if (!enabled) {
                restoreOriginalPage().catch(console.error);
                hideTranslationStatus();
            }
            
            updateTranslationStatus();
        });
    }

    // *** Button Position ***
    const $position = $menu.querySelector("#asw-button-position") as HTMLSelectElement;
    if ($position) {
        // Function to generate position options with translations
        function generatePositionOptions() {
            const positionOptions = [
                { value: "bottom-left", key: "Bottom Left" },
                { value: "bottom-right", key: "Bottom Right" },
                { value: "top-left", key: "Top Left" },
                { value: "top-right", key: "Top Right" },
                { value: "center-left", key: "Center Left" },
                { value: "center-right", key: "Center Right" }
            ];
            
            return positionOptions.map(option => 
                `<option value="${option.value}" class="asw-translate">${option.key}</option>`
            ).join('');
        }
        
        // Generate initial options
        $position.innerHTML = generatePositionOptions();
        $position.value = pluginConfig.position || "bottom-left";
        
        // Translate the options after generation
        $position.querySelectorAll("option.asw-translate").forEach((el) => {
            const text = el.textContent?.trim() || "";
            if (text) {
                el.textContent = getTranslatedLabel(el, text);
            }
        });

        $position.addEventListener("change", (event) => {
            const target = event.target as HTMLSelectElement;
            pluginConfig.position = target.value;
            updateWidgetPosition(target.value);
        });
    }

    // Initialiser le statut de traduction
    updateTranslationStatus();
    
    console.log('✅ Menu with translation rendered successfully');
}

/**
 * Mettre à jour l'affichage du statut de traduction
 */
function updateTranslationStatus(): void {
    const $statusContainer = $menu.querySelector("#asw-translation-status") as HTMLElement;
    const $statusText = $menu.querySelector("#asw-translation-status-text") as HTMLElement;
    const $progressContainer = $menu.querySelector("#asw-translation-progress") as HTMLElement;
    const $progressBar = $menu.querySelector("#asw-translation-progress-bar") as HTMLElement;

    if (!$statusContainer || !$statusText) return;

    const status = getPageTranslationStatus();
    const translatePageEnabled = getTranslatePageSetting();

    if (!translatePageEnabled || !status.supported) {
        $statusContainer.style.display = 'none';
        return;
    }

    $statusContainer.style.display = 'block';

    if (!status.available) {
        $statusText.textContent = t('Translation not available');
        $statusContainer.style.background = '#f8d7da';
        $statusContainer.style.color = '#721c24';
        return;
    }

    if (status.isTranslating) {
        $statusText.textContent = t('Translating...');
        $statusContainer.style.background = '#d1ecf1';
        $statusContainer.style.color = '#0c5460';
        
        if ($progressContainer && $progressBar) {
            $progressContainer.style.display = 'block';
            $progressBar.style.width = `${status.progress || 0}%`;
        }
    } else if (status.currentLanguage && status.currentLanguage !== status.originalLanguage) {
        $statusText.textContent = t('Translation complete');
        $statusContainer.style.background = '#d4edda';
        $statusContainer.style.color = '#155724';
        
        if ($progressContainer) {
            $progressContainer.style.display = 'none';
        }
    } else {
        $statusText.textContent = status.originalLanguage === userSettings.lang 
            ? t('Original language restored')
            : t('Ready to translate');
        $statusContainer.style.background = '#f8f9fa';
        $statusContainer.style.color = '#666';
        
        if ($progressContainer) {
            $progressContainer.style.display = 'none';
        }
    }
}

/**
 * Masquer le statut de traduction
 */
function hideTranslationStatus(): void {
    const $statusContainer = $menu.querySelector("#asw-translation-status") as HTMLElement;
    if ($statusContainer) {
        $statusContainer.style.display = 'none';
    }
}

/**
 * Afficher une erreur de traduction
 */
function showTranslationError(message: string): void {
    const $statusContainer = $menu.querySelector("#asw-translation-status") as HTMLElement;
    const $statusText = $menu.querySelector("#asw-translation-status-text") as HTMLElement;
    const $progressContainer = $menu.querySelector("#asw-translation-progress") as HTMLElement;

    if ($statusContainer && $statusText) {
        $statusContainer.style.display = 'block';
        $statusContainer.style.background = '#f8d7da';
        $statusContainer.style.color = '#721c24';
        $statusText.textContent = `${t('Translation error')}: ${message}`;
        
        if ($progressContainer) {
            $progressContainer.style.display = 'none';
        }

        // Masquer l'erreur après 5 secondes
        setTimeout(() => {
            updateTranslationStatus();
        }, 5000);
    }
}

/**
 * Obtenir le paramètre de traduction de page
 */
function getTranslatePageSetting(): boolean {
    const $toggle = $menu.querySelector("#asw-translate-page") as HTMLInputElement;
    return $toggle ? $toggle.checked : true;
}

/**
 * Gestionnaire d'événements pour la progression de traduction
 */
export function setupTranslationProgressHandlers(): void {
    // Écouter les événements de progression de traduction
    document.addEventListener('sienna-translation-progress', (event: CustomEvent) => {
        const $progressBar = $menu.querySelector("#asw-translation-progress-bar") as HTMLElement;
        if ($progressBar) {
            $progressBar.style.width = `${event.detail.progress}%`;
        }
        updateTranslationStatus();
    });

    document.addEventListener('sienna-translation-complete', () => {
        updateTranslationStatus();
    });

    document.addEventListener('sienna-translation-error', (event: CustomEvent) => {
        showTranslationError(event.detail.message || 'Unknown error');
    });
}

/**
 * Nettoyer les gestionnaires d'événements
 */
export function cleanupTranslationHandlers(): void {
    document.removeEventListener('sienna-translation-progress', updateTranslationStatus);
    document.removeEventListener('sienna-translation-complete', updateTranslationStatus);
    document.removeEventListener('sienna-translation-error', showTranslationError);
}



