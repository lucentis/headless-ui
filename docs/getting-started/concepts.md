
# Core Concepts

Lucentis Headless UI separates component behavior from component presentation.

Understanding this separation helps you choose the right level of abstraction and build interfaces that fit your application.

## Behavior and presentation

A user interface component usually combines two concerns:

- **Behavior:** state management, interactions, accessibility, and coordination between elements.
- **Presentation:** HTML structure, CSS, visual appearance, and layout.

Lucentis Headless UI keeps these concerns separate.

Core handles behavior without imposing a visual design. Components builds on Core to provide ready-to-use Vue components.

## Core and Components

The library provides two complementary packages.

### Core: composable APIs

Core exposes Vue composables that manage the behavior of interface patterns.

A composable can be used directly inside your own Vue components. You remain responsible for the markup and presentation.

You can also use Core as the foundation for a custom component library or design system.

### Components: ready-to-use components

Components provides Vue components built on top of Core.

They offer a convenient way to use common interface patterns without implementing their behavior yourself.

You can use them alongside your own components and styles.

## The composable API

Core composables follow a consistent API organized around three concepts:

| Concept | Responsibility |
| --- | --- |
| `state` | Exposes the current state of the behavior |
| `actions` | Provides operations that change or control the behavior |
| `bindings` | Provides attributes and event handlers used to connect your markup to the behavior |

This separation makes the API easier to understand and allows you to decide how each part is used in your own components.

Refer to the individual composable documentation for the exact state, actions, and bindings available.

## Composition

Interface patterns are often made of several cooperating elements.

For example, an accordion contains a root element, items, triggers, and content panels.

Core provides composables for these different parts. They can work together through the parent composable API, allowing you to build a component structure that matches your needs.

This approach keeps the behavior reusable without forcing a particular component hierarchy or visual structure.

## Vue integration

Lucentis Headless UI is built for Vue 3 and uses the Composition API.

Its composables are designed to work with Vue's reactivity system and can be integrated into components using `<script setup>` or the standard `setup()` function.

The library does not require a specific CSS framework or styling solution.

## Choosing the right level

Use Core when you want to control the markup, styling, and component architecture yourself.

Use Components when you want ready-to-use building blocks.

You can combine both packages in the same application whenever that makes sense.

## Next steps

- [Explore Core](/core/)
- [Explore Components](/components/)
- [Read the guides](/guides/)
