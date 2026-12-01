import {
    saveUserSettings,
    userSettings
} from "@/globals/userSettings";
import { LANGUAGES } from "./Languages";
import translateWidget from "@/views/menu/translateWidget";
import { $menu } from "@/views/menu/menu";
import { t } from "./translate";

// Function to get translated label
function getTranslatedLabel(el: Element, defaultValue: string): string {
    const key = el.getAttribute("data-translate") || defaultValue;

    if (!el.hasAttribute("data-translate") && defaultValue) {
        el.setAttribute("data-translate", key);
    }

    return t(key);
}

export function changeLanguage(newLang) {
    newLang = String(newLang || "").toLowerCase();

    if (!LANGUAGES.some(lang => lang.code === newLang)) {
        newLang = "en";
    }

    if (userSettings.lang !== newLang) {
        userSettings.lang = newLang;

        const $lang = $menu.querySelector("#asw-language");
        if ($lang) {
            $lang.value = newLang;
        }

        // Retraduire le widget
        translateWidget();
        
        // Retraduire les options du select de position
        const $position = $menu.querySelector("#asw-button-position");
        if ($position) {
            const currentValue = $position.value;
            
            // Regénérer les options avec les nouvelles traductions
            const positionOptions = [
                { value: "bottom-left", key: "Bottom Left" },
                { value: "bottom-right", key: "Bottom Right" },
                { value: "top-left", key: "Top Left" },
                { value: "top-right", key: "Top Right" },
                { value: "center-left", key: "Center Left" },
                { value: "center-right", key: "Center Right" }
            ];
            
            const positionOptionsHTML = positionOptions.map(option => 
                `<option value="${option.value}" class="asw-translate">${option.key}</option>`
            ).join('');
            
            $position.innerHTML = positionOptionsHTML;
            $position.value = currentValue; // Restaurer la valeur sélectionnée
            
            // Traduire les options après regénération
            $position.querySelectorAll("option.asw-translate").forEach((el) => {
                const text = el.textContent?.trim() || "";
                if (text) {
                    el.textContent = getTranslatedLabel(el, text);
                }
            });
        }
        
        saveUserSettings();
    }
}