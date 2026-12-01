import { injectToolCSS } from "../utils/cssGenerator";
import { ALL_ELEMENT_SELECTORS, PAGE_ROOT } from "../enum/Selectors";
import IToolConfig from "../types/IToolConfig";

export const adjustFontWeightConfig: IToolConfig = {
    id: "font-weight",
    selector: PAGE_ROOT,
    childrenSelector: ALL_ELEMENT_SELECTORS,
    styles: {
        'font-weight': '700'
    }
}

export default function adjustFontWeight(enable=false) {
    injectToolCSS({
        ...adjustFontWeightConfig,
        enable
    })
}