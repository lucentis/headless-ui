# Core

Core is the foundation of Lucentis Headless UI.

It provides Vue composables that manage the behavior of common interface patterns, without imposing a particular HTML structure, visual design, or styling solution.

You can use these composables directly in your application or build your own components and design system on top of them.

## Composable APIs

Each composable provides a consistent API organized around three parts:

| Part       | Description                                             |
| ---------- | ------------------------------------------------------- |
| `state`    | Reactive values describing the current state            |
| `actions`  | Methods for controlling or changing the behavior        |
| `bindings` | Attributes and event handlers to apply to your elements |

This structure separates behavior from presentation while keeping the API predictable across the library.

```ts
import { useButton } from '@lucentis/headless-ui-core'

const button = useButton()
```

You decide how to use the returned API in your own component:

```vue
<template>
    <button v-bind="button.bindings.root">Save changes</button>
</template>
```

The available state, actions, and bindings depend on the composable. Refer to its documentation for the complete API.

## Available composables

Core currently provides composables for these interface patterns:

- **Button** — button behavior and disabled state.
- **Separator** — semantic separation between content.
- **Alert** — alert-related behavior.
- **Collapsible** — expandable and collapsible content.
- **Accordion** — groups of expandable items.
- **Tabs** — tab navigation and associated panels.
- **Dialog** — modal dialog behavior.
- **Tooltip** — contextual information displayed on interaction.
- **Popover** — content displayed relative to a trigger.
- **Menu** — menu and menu item interactions.
- **Listbox** — selection from a list of options.
- **Select** — selection through a trigger and an options list.

Some patterns are composed of several cooperating composables. For example, an accordion uses a root composable and an item composable to coordinate its behavior.

See the [Composable APIs](/core/composables/button) documentation for details.

## Utilities

Core also exposes reusable utilities used by composables and custom components.

They cover several areas:

- **State** — controllable state, open state, disabled state, and presence.
- **Interactions** — outside-click handling, Escape handling, dismissal, and keyboard navigation.
- **Accessibility** — focus trapping and layer management.
- **Identifiers** — generating IDs for interface elements.

These utilities can be used independently when building custom components.

See the [Utilities](/core/utilities/) documentation for details.

## Configuration

Core supports application-wide configuration through `provideConfig`.

This lets you define shared defaults for behaviors such as dismissal, scroll locking, animation duration, and generated ID prefixes.

Individual composables can still receive their own options where applicable.

See [Configuration](/core/configuration) for the available options and usage.

## Building with Core

Core does not dictate how your components should look or how their markup should be organized.

You can:

- Use a composable directly inside an application component.
- Build a custom component around one composable.
- Combine multiple composables to create a more complex pattern.
- Create your own component library or design system.

If you want to build reusable components on top of Core, see the guide to [Building Custom Components](/guides/building-custom-components).

## Next steps

- [Explore the composable APIs](/core/composables/button)
- [Explore the utilities](/core/utilities/)
- [Learn about configuration](/core/configuration)
- [Explore ready-to-use Components](/components/)
