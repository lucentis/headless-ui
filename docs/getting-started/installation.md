
# Installation

Lucentis Headless UI is distributed as two separate packages:

- `@lucentis/headless-ui-core` provides composable APIs and utilities.
- `@lucentis/headless-ui` provides ready-to-use Vue components and depends on Core.

Both packages require Vue 3.5.32 or a compatible version.

## Prerequisites

Before installing Lucentis Headless UI, make sure your project uses Vue 3.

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

If you only need the composable APIs and utilities, install Core:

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

If you want to use the ready-to-use components, install:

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

The Components package depends on Core, so its dependency is installed automatically. You do not need to install Core separately.

## Choose your approach

| Package | Use case |
| --- | --- |
| `@lucentis/headless-ui-core` | Use composables and utilities directly |
| `@lucentis/headless-ui` | Use ready-to-use components |

You can also install both packages if you want to combine ready-to-use components with Core APIs.

## Next steps

- [Quick Start](/getting-started/quick-start)
- [Core overview](/core/)
- [Components overview](/components/)
