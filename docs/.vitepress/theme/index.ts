import DefaultTheme from 'vitepress/theme'
import ButtonExample from './components/demos/ButtonExample.vue'
import SeparatorExample from './components/demos/SeparatorExample.vue'
import AlertExample from './components/demos/AlertExample.vue'
import CollapsibleExample from './components/demos/CollapsibleExample.vue'
import AccordionExample from './components/demos/AccordionExample.vue'
import './style.css'

export default {
    extends: DefaultTheme,

    enhanceApp({ app }) {
        app.component('ButtonExample', ButtonExample)
        app.component('SeparatorExample', SeparatorExample)
        app.component('AlertExample', AlertExample)
        app.component('CollapsibleExample', CollapsibleExample)
        app.component('AccordionExample', AccordionExample)
    },
}
