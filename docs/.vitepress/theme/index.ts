import DefaultTheme from 'vitepress/theme'
import ButtonExample from './components/demos/ButtonExample.vue'
import './style.css'

export default {
    extends: DefaultTheme,

    enhanceApp({ app }) {
        app.component('ButtonExample', ButtonExample)
    },
}
