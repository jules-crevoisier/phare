import bigCursorIcon from "../icons/bigCursorIcon.svg"
import stopAnimationsIcon from "../icons/stopAnimationsIcon.svg"
import readingGuideIcon from "../icons/readingGuideIcon.svg"

const icon = (path: string): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

export default [
    {
        label: "Text to Speech",
        key: "text-to-speech",
        icon: icon("M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z")
    },
    {
        label: "Pause GIFs",
        key: "stop-gifs",
        icon: icon("M6 19h4V5H6v14zm8-14v14h4V5h-4z")
    },
    {
        label: "Hide Images",
        key: "hide-images",
        icon: icon("M21 5c0-1.1-.9-2-2-2H5.83L21 18.17V5zM2.81 2.81 1.39 4.22 3 5.83V19c0 1.1.9 2 2 2h13.17l1.61 1.61 1.41-1.41L2.81 2.81zM6 17l3-4 2.25 3 .82-1.1 2.1 2.1H6z")
    },
    {
        label: "Highlight Focus",
        key: "highlight-focus",
        icon: icon("M3 5v4h2V5h4V3H5c-1.1 0-2 .9-2 2zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2z")
    },
    {
        label: "Reading Mask",
        key: "reading-mask",
        icon: icon("M2 5h20v3H2V5zm0 11h20v3H2v-3z")
    },
    {
        label: "Big Cursor",
        key: "big-cursor",
        icon: bigCursorIcon,
    },
    {
        label: "Stop Animations",
        key: "stop-animations",
        icon: stopAnimationsIcon,
    },
    {
        label: "Reading Guide",
        key: "readable-guide",
        icon: readingGuideIcon,
    },
]
