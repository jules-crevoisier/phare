/**
 * Quinze outils, dans l'ordre du panneau UserWay de lacity.gov.
 */

const icon = (body: string): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export interface MenuButton {
    label: string;
    key: string;
    icon: string;
    className?: string;
}

const buttons: MenuButton[] = [
    {
        label: "Screen Reader",
        key: "text-to-speech",
        icon: icon("<path d=\"M3 10v4M6 8v8M9 5v14M12 8v8M15 10v4M18 7v10M21 10v4\"/>")
    },
    {
        label: "Contrast +",
        key: "contrast-plus",
        className: "asw-cycle",
        icon: icon("<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4a8 8 0 0 0 0 16z\" fill=\"currentColor\" stroke=\"none\"/>")
    },
    {
        label: "Smart Contrast",
        key: "smart-contrast",
        icon: icon("<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 8v8M15 12a3 3 0 0 1-3 3\"/>")
    },
    {
        label: "Highlight Links",
        key: "highlight-links",
        icon: icon("<path d=\"M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1\"/><path d=\"M14 11a5 5 0 0 0-7.1-.1l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1\"/>")
    },
    {
        label: "Bigger Text",
        key: "bigger-text",
        icon: icon("<path d=\"M5 7V5h8v2M9 5v14M7 19h4M14 11h6M17 11v8M15.5 19h3\"/>")
    },
    {
        label: "Text Spacing",
        key: "text-spacing",
        icon: icon("<path d=\"M4 12h16M7 8l-3 4 3 4M17 8l3 4-3 4\"/>")
    },
    {
        label: "Pause Animations",
        key: "stop-animations",
        icon: icon("<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M10 9v6M14 9v6\"/>")
    },
    {
        label: "Hide Images",
        key: "hide-images",
        icon: icon("<rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"2\"/><path d=\"M4 16l4-4 3 3 3-4 6 6M8 9h.01M5 19L19 5\"/>")
    },
    {
        label: "Dyslexia Friendly",
        key: "readable-font",
        icon: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><text x=\"12\" y=\"16\" text-anchor=\"middle\" font-size=\"12\" font-family=\"Georgia,serif\" font-weight=\"700\" fill=\"currentColor\">Df</text></svg>"
    },
    {
        label: "Cursor",
        key: "big-cursor",
        icon: icon("<path d=\"M6 4l11 8-5 .6 2.6 5.2-1.8.9L10 13.4 6 16.5V4z\"/>")
    },
    {
        label: "Tooltips",
        key: "tooltips",
        icon: icon("<path d=\"M12 18h.01M9.1 9a3 3 0 1 1 4.6 2.5c-.8.6-1.2 1.1-1.2 2\"/><circle cx=\"12\" cy=\"12\" r=\"8\"/>")
    },
    {
        label: "Page Structure",
        key: "page-structure",
        className: "asw-action",
        icon: icon("<path d=\"M12 4l7 4-7 4-7-4 7-4zM5 12l7 4 7-4M5 16l7 4 7-4\"/>")
    },
    {
        label: "Line Height",
        key: "line-height",
        icon: icon("<path d=\"M8 6h13M8 12h13M8 18h13M4 4v4M3 5l1-1 1 1M4 16v4M3 19l1 1 1-1\"/>")
    },
    {
        label: "Text Align",
        key: "text-align",
        className: "asw-cycle",
        icon: icon("<path d=\"M4 6h16M4 10h10M4 14h16M4 18h10\"/>")
    },
    {
        label: "Dictionary",
        key: "dictionary",
        icon: icon("<path d=\"M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4z\"/><path d=\"M6 4a2 2 0 0 0-2 2v14\"/><path d=\"M10 8h6M10 12h6\"/>")
    }
];

export default buttons;
