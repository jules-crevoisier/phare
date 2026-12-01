/**
 * Six profils, les mêmes que le menu d'accessibilité de lacity.gov.
 */

export interface AccessibilityProfile {
    id: string;
    name: string;
    description: string;
    icon: string;
    settings: Record<string, string | number | boolean>;
}

const icon = (path: string): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

export const ACCESSIBILITY_PROFILES: AccessibilityProfile[] = [
    {
        id: "seizure",
        name: "Seizure safe",
        description: "Stops motion and strong color",
        icon: icon("M12 3a9 9 0 1 0 .01 18.01A9 9 0 0 0 12 3zm-1 4h2v6h-2V7zm0 8h2v2h-2v-2z"),
        settings: {
            "stop-animations": true,
            "stop-gifs": true,
            contrast: "monochrome"
        }
    },
    {
        id: "vision",
        name: "Vision impaired",
        description: "Larger text, contrast and a bigger cursor",
        icon: icon("M12 6a6 6 0 1 0 .01 12.01A6 6 0 0 0 12 6zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"),
        settings: {
            fontSize: 1.4,
            contrast: "dark-contrast",
            "big-cursor": true,
            "highlight-links": true
        }
    },
    {
        id: "adhd",
        name: "ADHD",
        description: "Fewer distractions and a reading guide",
        icon: icon("M12 3l1 5.2L18 9l-4.2 1.2L12 15l-1.8-4.8L6 9l4.8-.8L12 3z"),
        settings: {
            "stop-animations": true,
            "stop-gifs": true,
            "readable-guide": true
        }
    },
    {
        id: "cognitive",
        name: "Cognitive",
        description: "Calmer page, spacing and a reading guide",
        icon: icon("M5 5h14v3H5V5zm0 5h14v3H5v-3zm0 5h9v3H5v-3z"),
        settings: {
            fontSize: 1.2,
            "text-spacing": true,
            "line-height": true,
            "letter-spacing": true,
            "readable-guide": true,
            "stop-animations": true
        }
    },
    {
        id: "motor",
        name: "Motor",
        description: "Larger content and a bigger cursor",
        icon: icon("M8 4h8v3H8V4zm-2 5h12v3H6V9zm2 5h8v3H8v-3z"),
        settings: {
            fontSize: 1.3,
            "big-cursor": true
        }
    },
    {
        id: "screen-reader",
        name: "Screen reader",
        description: "Reads the text you click",
        icon: icon("M4 10v4h3l4 4V6L7 10H4zm9.5 2a2.5 2.5 0 0 0-1.5-2.3v4.6A2.5 2.5 0 0 0 13.5 12z"),
        settings: {
            "text-to-speech": true
        }
    }
];

export const DEFAULT_PROFILE: AccessibilityProfile = {
    id: "default",
    name: "No profile",
    description: "Standard appearance",
    icon: icon("M12 3a9 9 0 1 0 .01 18.01A9 9 0 0 0 12 3z"),
    settings: {
        fontSize: 1
    }
};
