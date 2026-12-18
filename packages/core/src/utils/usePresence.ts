import { ref, watch, onUnmounted } from 'vue'
import type { ComputedRef, Ref } from 'vue'

export function usePresence(isOpen: ComputedRef<boolean> | Ref<boolean>, animationDuration: number = 0): Ref<boolean> {
    const isPresent = ref(isOpen.value)

    let timer: ReturnType<typeof setTimeout> | null = null

    watch(isOpen, (open) => {
        if (timer !== null) {
            clearTimeout(timer)
            timer = null
        }

        if (open) {
            // Enter: make the element present immediately.
            isPresent.value = true
            return
        }

        // Exit: keep the element present until the animation finishes.
        if (animationDuration <= 0) {
            isPresent.value = false
            return
        }

        timer = setTimeout(() => {
            isPresent.value = false
            timer = null
        }, animationDuration)
    })

    onUnmounted(() => {
        if (timer !== null) {
            clearTimeout(timer)
            timer = null
        }
    })

    return isPresent
}
