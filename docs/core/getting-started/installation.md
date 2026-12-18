# Installation

Lucentis Headless UI is distributed as two packages:

- `@lucentis/headless-ui-core` provides composable APIs and utilities.
- `@lucentis/headless-ui` provides ready-to-use Vue components built on top of Core.

## Prerequisites

Before installing Lucentis Headless UI, make sure your project uses **Vue 3.5.32 or later**.

If Vue is not already installed:

::: code-group

```sh [npm]
npm install vue
```

```sh [pnpm]
pnpm add vue
```

```sh [yarn]
yarn add vue
```

:::

## Install Core

If you want to use composable APIs and utilities directly, install Core:

::: code-group

```sh [npm]
npm install @lucentis/headless-ui-core
```

```sh [pnpm]
pnpm add @lucentis/headless-ui-core
```

```sh [yarn]
yarn add @lucentis/headless-ui-core
```

:::

## Install Components

If you want to use the ready-to-use Vue components, install:

::: code-group

```sh [npm]
npm install @lucentis/headless-ui
```

```sh [pnpm]
pnpm add @lucentis/headless-ui
```

```sh [yarn]
yarn add @lucentis/headless-ui
```

:::

::: tip Core is installed automatically
The Components package depends on Core. Installing `@lucentis/headless-ui` automatically installs `@lucentis/headless-ui-core` as a dependency.

You do not need to install Core separately unless you also want to import its APIs directly.
:::

## Choose your package

| Package                      | Use case                               |
| ---------------------------- | -------------------------------------- |
| `@lucentis/headless-ui-core` | Use composables and utilities directly |
| `@lucentis/headless-ui`      | Use ready-to-use components            |

You can install both packages if you want to combine ready-to-use components with direct access to Core APIs.

## Next steps

- [Quick Start](/getting-started/quick-start)
- [Core overview](/core/)
- [Components overview](/components/)
