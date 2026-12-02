# Configuration

Core provides application-wide configuration through `provideConfig`.

You can use it to define shared defaults for behaviors such as dismissal, scroll locking, animation duration, and generated IDs.

Configuration is resolved through three levels:

1. **Library defaults** provide the base configuration.
2. **Plugin configuration** overrides the library defaults for the application.
3. **Local configuration** overrides the plugin configuration for a specific component subtree.

Each level only needs to define the options it wants to change. Unspecified options are inherited from the level above.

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

You only need to provide the options you want to change. Unspecified options keep their inherited values.

## Configuration levels

### Library defaults

Core includes a default configuration, so no setup is required to use the composables.

These defaults are used whenever no application-level or local configuration overrides them.

### Plugin configuration

The plugin can provide configuration for the entire application.

Plugin options override the library defaults. Any option not specified by the plugin keeps its library default value.

```ts
app.use(
    createHeadlessUI({
        config: {
            closeOnEscape: false,
            animationDuration: 200,
        },
    }),
)
```

This configuration becomes the application-wide configuration inherited by components.

### Local configuration

Use `provideConfig()` to override configuration for a specific component subtree.

Local configuration takes precedence over plugin configuration. Options that are not specified continue to inherit their values from the parent configuration.

```vue
<script setup lang="ts">
import { provideConfig } from '@lucentis/headless-ui-core'

provideConfig({
    closeOnEscape: true,
})
</script>

<template>
    <MyComponent />
</template>
```

For example, if the plugin sets `closeOnEscape` to `false` and `animationDuration` to `200`, this local configuration changes only `closeOnEscape`.

Descendants of this component will use:

- `closeOnEscape: true` from the local configuration.
- `animationDuration: 200` inherited from the plugin configuration.

Components outside this subtree continue to use the plugin configuration.

## Available options

| Option                | Type                              | Default      | Description                                                                     |
| --------------------- | --------------------------------- | ------------ | ------------------------------------------------------------------------------- |
| `scrollLock`          | `'padding' \| 'margin' \| 'none'` | `'padding'`  | Controls scrollbar width compensation when a modal dialog locks page scrolling. |
| `closeOnOutsideClick` | `boolean`                         | `true`       | Controls whether clicking outside dismisses supported overlays.                 |
| `closeOnEscape`       | `boolean`                         | `true`       | Controls whether pressing Escape dismisses supported overlays.                  |
| `animationDuration`   | `number`                          | `0`          | Duration in milliseconds used for exit transitions.                             |
| `idPrefix`            | `string`                          | `'headless'` | Prefix used for generated IDs when no specific prefix is provided.              |

### Scroll locking

The `scrollLock` option controls how modal dialogs handle page scrolling.

| Value       | Behavior                                                                            |
| ----------- | ----------------------------------------------------------------------------------- |
| `'padding'` | Locks page scrolling and compensates for the scrollbar width using `padding-right`. |
| `'margin'`  | Locks page scrolling and compensates for the scrollbar width using `margin-right`.  |
| `'none'`    | Disables modal dialog scroll locking.                                               |

```ts
provideConfig({
    scrollLock: 'margin',
})
```

### Dismiss behavior

The `closeOnOutsideClick` option controls whether clicking outside dismisses supported overlays.

The `closeOnEscape` option controls whether pressing Escape dismisses supported overlays.

Both options default to `true`.

```ts
provideConfig({
    closeOnOutsideClick: false,
    closeOnEscape: true,
})
```

### Animation duration

The `animationDuration` option defines how long a component remains present after its open state changes to closed.

The default value is `0`, which means there is no exit delay.

```ts
provideConfig({
    animationDuration: 200,
})
```

The duration is expressed in milliseconds.

### Generated IDs

The `idPrefix` option defines the default prefix used for generated IDs.

```ts
provideConfig({
    idPrefix: 'my-app',
})
```

## Next steps

- Explore the [Composable APIs](/core/).
- Learn about the available [Utilities](/core/utilities/).
