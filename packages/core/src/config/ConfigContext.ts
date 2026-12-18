import { inject, provide } from 'vue'
import type { InjectionKey } from 'vue'
import { defaults } from './defaults'
import type { HeadlessUIConfig } from './types'

const ConfigContextKey: InjectionKey<Required<HeadlessUIConfig>> = Symbol('HeadlessUIConfig')

/**
 * Provides configuration values for the current component subtree.
 *
 * @param config - Configuration values that override inherited values.
 */
export function provideConfig(config: Partial<HeadlessUIConfig>): void {
    const parentConfig = inject(ConfigContextKey, defaults)

    provide(ConfigContextKey, { ...parentConfig, ...config })
}

/**
 * Returns the configuration provided by the nearest ancestor, or the library defaults.
 *
 * @returns The resolved configuration.
 */
export function useConfig(): Required<HeadlessUIConfig> {
    return inject(ConfigContextKey, defaults)
}
