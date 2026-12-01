# Core Concepts

Lucentis Headless UI separates component behavior from component presentation.

Understanding this separation helps you choose the right approach for building interfaces with the library.

## Behavior and presentation

A user interface component usually combines two concerns:

- **Behavior:** state management, interactions, accessibility, and coordination between elements.
- **Presentation:** HTML structure, CSS, visual appearance, and layout.

Lucentis Headless UI separates these concerns into two layers:

- **Core** handles behavior through composable APIs, without imposing visual design or markup.
- **Components** provides ready-to-use Vue components built on top of Core.

Each layer offers a different way to build your interface.

## Core: composable APIs

Core exposes Vue composables that manage the behavior of interface patterns.

You use these composables inside your own Vue components and decide how to connect their API to your markup.

This gives you control over:

- The HTML structure.
- The visual appearance and styling.
- The component architecture.
- How behavior is integrated into your application.

Core is intended for developers who want to build their own components or create a custom design system.

## Components: ready-to-use components

Components provides ready-to-use Vue components built on top of Core.

They offer a convenient way to use common interface patterns without implementing their behavior and markup yourself.

You remain in control of their appearance through your own styles.

::: tip Which approach should you choose?
Choose **Core** if you want to build your own components and control their structure and behavior.

Choose **Components** if you prefer ready-to-use building blocks that you can style to match your application.
:::

## The composable API

Core composables follow a consistent API organized around three concepts:

| Part       | Responsibility                                                                 |
| ---------- | ------------------------------------------------------------------------------ |
| `state`    | Exposes reactive information about the current behavior.                       |
| `actions`  | Provides the operations available to control or change the behavior.           |
| `bindings` | Provides attributes and event handlers to connect your markup to the behavior. |

For example, a composable may expose a disabled state through `state` and provide the corresponding attributes through `bindings`.

```ts
const button = useButton({
    disabled: true,
})
```

You can then apply its bindings to your own element:

```vue
<button v-bind="button.bindings.root">
    Save changes
</button>
```

The exact properties available in each part depend on the composable.

::: info Not every composable needs actions
Some behaviors are entirely driven by their options or reactive state. In those cases, the `actions` object may be empty.
:::

Refer to each composable's API reference for its exact state, actions, and bindings.

## Composition

Interface patterns are often made of several cooperating elements.

For example, an accordion contains a root element, items, triggers, and content panels. These elements need to coordinate their behavior.

Core supports composing APIs so that related elements can share the necessary state and behavior.

There are two ways to organize this composition:

- **Within the same component:** create the parent API and pass it to child composables.
- **Across separate Vue components:** use the provided context helpers to share the parent API through the component hierarchy.

This allows you to organize your implementation according to your component architecture, without imposing a particular visual structure.

See the [Core documentation](/core/) for composables that use these composition patterns.

## Vue integration

Lucentis Headless UI is built for **Vue 3** and uses the Composition API.

Its composables and components integrate with Vue's reactivity system and can be used in components with either:

- `<script setup>`
- The standard `setup()` function.

The library does not require a specific CSS framework or styling solution.

## Choosing the right approach

| Choose         | When you want to...                                                 |
| -------------- | ------------------------------------------------------------------- |
| **Core**       | Build your own components and control their structure and behavior. |
| **Components** | Use ready-to-use building blocks and customize their appearance.    |

## Next steps

- [Explore Core](/core/)
- [Explore Components](/components/)
- [Read the guides](/guides/)
