import { saveUserSettings, userSettings } from "@/globals/userSettings";
import { applyAllSettings } from "@/runtime/applySettings";
import ProfileManager from "@/profiles/ProfileManager";

/** Remet la page et le menu dans leur état d'origine. */
export default function reset(): void {
    userSettings.states = { fontSize: 1 };
    userSettings.fontSize = 1;
    ProfileManager.getInstance().clear();
    applyAllSettings();
    saveUserSettings();
}
