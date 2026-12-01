import { describe, it, expect, vi } from 'vitest'
import { nextTick, reactive, ref } from 'vue'
import { useTrigger } from './useTrigger'
import type { TriggerProps } from './useTrigger'

function createClick() {
    return new MouseEvent('click', { cancelable: true })
}

function createBindings(internal: (event: MouseEvent) => void = vi.fn()) {
    return () => ({ id: 'trigger', 'aria-expanded': false, onClick: internal })
}

describe('useTrigger', () => {
    it('keeps the other bindings unchanged', () => {
        const trigger = useTrigger({}, createBindings())
        expect(trigger.value.id).toBe('trigger')
        expect(trigger.value['aria-expanded']).toBe(false)
    })

    it('runs the internal click when there is no consumer handler', () => {
        const internal = vi.fn()
        const trigger = useTrigger({}, createBindings(internal))
        const event = createClick()

        trigger.value.onClick(event)

        expect(internal).toHaveBeenCalledTimes(1)
        expect(internal).toHaveBeenCalledWith(event)
    })

    it('runs the consumer handler with the event before the internal click', () => {
        const calls: string[] = []
        const onClick = vi.fn(() => calls.push('consumer'))
        const trigger = useTrigger(
            { onClick },
            createBindings(() => calls.push('internal')),
        )
        const event = createClick()

        trigger.value.onClick(event)

        expect(onClick).toHaveBeenCalledWith(event)
        expect(calls).toEqual(['consumer', 'internal'])
    })

    it('skips the internal click when the consumer handler calls preventDefault', () => {
        const internal = vi.fn()
        const onClick = vi.fn((event: MouseEvent) => event.preventDefault())
        const trigger = useTrigger({ onClick }, createBindings(internal))

        trigger.value.onClick(createClick())

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(internal).not.toHaveBeenCalled()
    })

    describe('several listeners', () => {
        it('runs every handler in order, then the internal click', () => {
            const calls: string[] = []
            const trigger = useTrigger(
                { onClick: [() => calls.push('first'), () => calls.push('second')] },
                createBindings(() => calls.push('internal')),
            )

            trigger.value.onClick(createClick())

            expect(calls).toEqual(['first', 'second', 'internal'])
        })

        it('skips the internal click when any handler calls preventDefault, and still runs the others', () => {
            const internal = vi.fn()
            const second = vi.fn()
            const trigger = useTrigger(
                { onClick: [(event: MouseEvent) => event.preventDefault(), second] },
                createBindings(internal),
            )

            trigger.value.onClick(createClick())

            expect(second).toHaveBeenCalledTimes(1)
            expect(internal).not.toHaveBeenCalled()
        })

        it('accepts an empty array', () => {
            const internal = vi.fn()
            const trigger = useTrigger({ onClick: [] }, createBindings(internal))

            trigger.value.onClick(createClick())

            expect(internal).toHaveBeenCalledTimes(1)
        })
    })

    describe('reactivity', () => {
        it('reads the consumer handler at click time', () => {
            const props = reactive<TriggerProps>({})
            const trigger = useTrigger(props, createBindings())
            const onClick = vi.fn()

            props.onClick = onClick
            trigger.value.onClick(createClick())

            expect(onClick).toHaveBeenCalledTimes(1)
        })

        it('follows the bindings returned by the getter', async () => {
            const id = ref('first')
            const trigger = useTrigger({}, () => ({ id: id.value, onClick: vi.fn() }))
            expect(trigger.value.id).toBe('first')

            id.value = 'second'
            await nextTick()

            expect(trigger.value.id).toBe('second')
        })

        it('runs the internal click of the latest bindings', async () => {
            const internalFirst = vi.fn()
            const internalSecond = vi.fn()
            const current = ref(internalFirst)
            const trigger = useTrigger({}, () => ({ onClick: current.value }))

            current.value = internalSecond
            await nextTick()
            trigger.value.onClick(createClick())

            expect(internalFirst).not.toHaveBeenCalled()
            expect(internalSecond).toHaveBeenCalledTimes(1)
        })
    })
})
