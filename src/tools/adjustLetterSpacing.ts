import { injectToolCSS } from "../utils/cssGenerator";
import { ALL_ELEMENT_SELECTORS, PAGE_ROOT } from "../enum/Selectors";
import IToolConfig from "../types/IToolConfig";

export const adjustLetterSpacingConfig: IToolConfig = {
    id: "letter-spacing",
    selector: PAGE_ROOT,
    childrenSelector: ALL_ELEMENT_SELECTORS,
    styles: {
        'letter-spacing': '2px'
    }
}

export default function adjustLetterSpacing(enable=false) {
    injectToolCSS({
        ...adjustLetterSpacingConfig,
        enable
    })
}