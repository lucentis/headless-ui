# Configuration

Core provides application-wide configuration through `provideConfig`.

You can use it to define shared defaults for behaviors such as dismissal, scroll locking, animation duration, and generated IDs.

## Providing configuration

Import `provideConfig` from `@lucentis/headless-ui-core` and call it in the `setup()` of a component.

```vue
<script setup lang="ts">
import { provideConfig } from '@lucentis/headless-ui-core'

provideConfig({
    closeOnEscape: true,
    closeOnOutsideClick: false,
    animationDuration: 200,
    idPrefix: 'my-app',
})
</script>

<template>
    <router-view />
</template>
```

The configuration is provided to descendant components through Vue's dependency injection system.

You only need to provide the options you want to change. Unspecified options keep their default values.

## Available options

| Option                | Type                              | Default      | Description                                                                           |
| --------------------- | --------------------------------- | ------------ | ------------------------------------------------------------------------------------- |
| `scrollLock`          | `'padding' \| 'margin' \| 'none'` | `'padding'`  | Controls how scrollbar width is compensated when a modal dialog locks page scrolling. |
| `closeOnOutsideClick` | `boolean`                         | `true`       | Controls whether clicking outside dismisses supported overlays.                       |
| `closeOnEscape`       | `boolean`                         | `true`       | Controls whether pressing Escape dismisses supported overlays.                        |
| `animationDuration`   | `number`                          | `0`          | Duration in milliseconds used for exit transitions.                                   |
| `idPrefix`            | `string`                          | `'headless'` | Prefix used for generated IDs when no specific prefix is provided.                    |

### Scroll locking

The `scrollLock` option controls how the page compensates for the scrollbar when a modal dialog locks scrolling.

- `'padding'` — compensates using padding.
- `'margin'` — compensates using margin.
- `'none'` — disables scrollbar compensation.

The default is `'padding'`.

### Dismissal

Two options control how supported overlays are dismissed:

- `closeOnOutsideClick` — clicking outside an overlay closes it.
- `closeOnEscape` — pressing Escape closes it.

Both options default to `true`.

### Animation duration

The `animationDuration` option defines how long an element remains present after being closed.

```ts
provideConfig({
    animationDuration: 200,
})
```

The default is `0`, meaning no exit delay is applied.

### ID prefix

Core generates IDs for elements that need to reference one another, such as dialog titles, descriptions, triggers, and content.

You can customize the default prefix:

```ts
provideConfig({
    idPrefix: 'my-app',
})
```

Some composables also use their own specific prefixes for generated IDs.

## Reading configuration

Core exposes `useConfig()` to retrieve the resolved configuration.

```ts
import { useConfig } from '@lucentis/headless-ui-core'

const config = useConfig()

console.log(config.closeOnEscape)
```

If no configuration has been provided by an ancestor, `useConfig()` returns the library defaults.

## Default configuration

When no options are provided, Core uses the following values:

```ts
{
  scrollLock: 'padding',
  closeOnOutsideClick: true,
  closeOnEscape: true,
  animationDuration: 0,
  idPrefix: 'headless',
}
```

## Next steps

- [Explore the composable APIs](/core/composables/button)
- [Explore the utilities](/core/utilities/)
- [Learn about building custom components](/guides/building-custom-components)
