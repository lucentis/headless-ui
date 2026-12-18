import DefaultTheme from 'vitepress/theme'
import AccordionExample from './components/demos/AccordionExample.vue'
import ButtonExample from './components/demos/ButtonExample.vue'
import SeparatorExample from './components/demos/SeparatorExample.vue'
import AlertExample from './components/demos/AlertExample.vue'
import CollapsibleExample from './components/demos/CollapsibleExample.vue'
import TabsExample from './components/demos/TabsExample.vue'
import DialogExample from './components/demos/DialogExample.vue'
import PopoverExample from './components/demos/PopoverExample.vue'
import TooltipExample from './components/demos/TooltipExample.vue'
import MenuExample from './components/demos/MenuExample.vue'
import ListboxExample from './components/demos/ListboxExample.vue'
import SelectExample from './components/demos/SelectExample.vue'
import UseDisabledExample from './components/demos/UseDisabledExample.vue'
import UseControllableStateExample from './components/demos/UseControllableStateExample.vue'
import UseOpenStateExample from './components/demos/UseOpenStateExample.vue'
import UsePresenceExample from './components/demos/UsePresenceExample.vue'
import UseArrowNavigationExample from './components/demos/UseArrowNavigationExample.vue'
import UseEscapeExample from './components/demos/UseEscapeExample.vue'
import UseOutsideClickExample from './components/demos/UseOutsideClickExample.vue'
import UseDismissExample from './components/demos/UseDismissExample.vue'
import UseScrollLockExample from './components/demos/UseScrollLockExample.vue'
import UseFocusTrapExample from './components/demos/UseFocusTrapExample.vue'
import UseLayerExample from './components/demos/UseLayerExample.vue'

import './style.css'

export default {
    extends: DefaultTheme,

    enhanceApp({ app }) {
        app.component('AccordionExample', AccordionExample)
        app.component('ButtonExample', ButtonExample)
        app.component('SeparatorExample', SeparatorExample)
        app.component('AlertExample', AlertExample)
        app.component('CollapsibleExample', CollapsibleExample)
        app.component('TabsExample', TabsExample)
        app.component('DialogExample', DialogExample)
        app.component('PopoverExample', PopoverExample)
        app.component('TooltipExample', TooltipExample)
        app.component('MenuExample', MenuExample)
        app.component('ListboxExample', ListboxExample)
        app.component('SelectExample', SelectExample)
        app.component('UseDisabledExample', UseDisabledExample)
        app.component('UseControllableStateExample', UseControllableStateExample)
        app.component('UseOpenStateExample', UseOpenStateExample)
        app.component('UsePresenceExample', UsePresenceExample)
        app.component('UseArrowNavigationExample', UseArrowNavigationExample)
        app.component('UseEscapeExample', UseEscapeExample)
        app.component('UseOutsideClickExample', UseOutsideClickExample)
        app.component('UseScrollLockExample', UseScrollLockExample)
        app.component('UseDismissExample', UseDismissExample)
        app.component('UseFocusTrapExample', UseFocusTrapExample)
        app.component('UseLayerExample', UseLayerExample)
    },
}
