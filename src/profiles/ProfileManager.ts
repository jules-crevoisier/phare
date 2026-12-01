/**
 * Applique un profil en écrivant les mêmes clés que les boutons du menu.
 */

import { ACCESSIBILITY_PROFILES, DEFAULT_PROFILE, AccessibilityProfile } from "./AccessibilityProfiles";
import { userSettings, saveUserSettings } from "@/globals/userSettings";
import { applyAllSettings } from "@/runtime/applySettings";
import { queryWidgetAll } from "@/runtime/widgetHost";

const PROFILE_KEY = "sienna-accessibility-profile";

export class ProfileManager {
    private static instance: ProfileManager;
    private currentProfileId = "default";

    private constructor() {
        try {
            const saved = localStorage.getItem(PROFILE_KEY);
            if (saved) {
                this.currentProfileId = saved;
            }
        } catch {
            this.currentProfileId = "default";
        }
    }

    /** Instance unique. */
    public static getInstance(): ProfileManager {
        if (!ProfileManager.instance) {
            ProfileManager.instance = new ProfileManager();
        }
        return ProfileManager.instance;
    }

    /** Profils proposés, défaut compris. */
    public getAvailableProfiles(): AccessibilityProfile[] {
        return [DEFAULT_PROFILE, ...ACCESSIBILITY_PROFILES];
    }

    /** Profil actuellement mémorisé. */
    public getCurrentProfile(): AccessibilityProfile {
        return this.getAvailableProfiles().find((profile) => profile.id === this.currentProfileId)
            ?? DEFAULT_PROFILE;
    }

    /**
     * Remplace les réglages par ceux du profil, puis les applique à la page.
     *
     * @param profileId - Identifiant du profil
     */
    public applyProfile(profileId: string): void {
        const profile = this.getAvailableProfiles().find((item) => item.id === profileId);
        if (!profile) {
            return;
        }

        this.currentProfileId = profileId;
        localStorage.setItem(PROFILE_KEY, profileId);
        userSettings.states = {};
        userSettings.fontSize = 1;

        Object.entries(profile.settings).forEach(([key, value]) => {
            if (key === "fontSize" && typeof value === "number") {
                userSettings.fontSize = value;
                userSettings.states.fontSize = value;
                return;
            }
            userSettings.states[key] = value;
        });

        saveUserSettings();
        applyAllSettings();
    }

    /** Oublie le profil choisi, sans toucher aux réglages manuels. */
    public markCustom(): void {
        this.currentProfileId = "custom";
        localStorage.setItem(PROFILE_KEY, "custom");
        queryWidgetAll(".asw-profile-card").forEach((card) => card.classList.remove("selected"));
    }

    /** Revenir au profil neutre. */
    public clear(): void {
        this.currentProfileId = "default";
        localStorage.removeItem(PROFILE_KEY);
    }
}

export default ProfileManager;
