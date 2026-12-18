# Accessibility Utilities

Accessibility utilities provide reusable behavior for managing keyboard focus and coordinating layered interface elements.

They can be used independently or combined with other utilities to build accessible interactions.

## `useFocusTrap`

`useFocusTrap` keeps keyboard focus within a container while it is active.

It is commonly used by modal dialogs and other interfaces that temporarily require the user's attention.

When activated, it moves focus to an appropriate element inside the container. Pressing Tab or Shift + Tab then keeps focus within the available focusable elements.

When deactivated, focus is restored to the element that was focused before activation, provided that focus has not intentionally moved outside the container.

### Usage

<UseFocusTrapExample />

The initial focus target is selected in the following order:

1. The element provided through `initialFocus`, if specified.
2. The first element with the `data-autofocus` attribute.
3. The first focusable element inside the container.
4. The container itself, if no focusable element is found.

When the container itself receives focus, `useFocusTrap` automatically adds `tabindex="-1"` to make it programmatically focusable.

### API

#### `useFocusTrap(options)`

| Option         | Type                       | Description                                                                      |
| -------------- | -------------------------- | -------------------------------------------------------------------------------- |
| `container`    | `Ref<HTMLElement \| null>` | Element in which focus must remain.                                              |
| `active`       | `Ref<boolean>`             | Whether the focus trap is active.                                                |
| `initialFocus` | `Ref<HTMLElement \| null>` | Optional element that receives focus when activated.                             |
| `returnFocus`  | `Ref<HTMLElement \| null>` | Optional fallback target when the previously focused element cannot be restored. |

This utility does not return a value.

::: info Focus restoration
The element that was focused before activation is remembered.

When the focus trap is deactivated, focus is restored only if the current focus is still inside the container or has been lost to the document body. If focus has intentionally moved to another element outside the container, it is left there.

If the previously focused element is no longer available, `returnFocus` can provide a fallback target. For example, this is useful when the original trigger has been replaced or unmounted.
:::

::: warning Focusable elements
The utility identifies common interactive elements, including links, buttons, form controls and elements with a `tabindex` other than `-1`.

It does not automatically make the rest of the page inert or prevent programmatic focus changes outside the container. Those responsibilities remain with the component using the utility.
:::

## `useLayer`

`useLayer` manages the relationship between active interface layers.

A layer represents an interactive element that can overlap other elements, such as a dialog, popover, menu or dropdown.

The utility maintains a shared stack of active layers and exposes information that allows other utilities to coordinate their behavior.

### Usage

<UseLayerExample />

Each active layer is added to the stack. When it becomes inactive or is unmounted, it is removed.

The returned `isTopLayer` property indicates whether the layer is currently at the top of the stack.

The `acceptsOutsideClick` method determines whether an outside interaction should be handled by that layer:

- Interactions inside a layer above it are ignored.
- Interactions are blocked when a modal layer exists above it.
- Otherwise, the interaction can be handled normally.

### API

#### `useLayer(options)`

| Option    | Type                         | Default | Description                                                         |
| --------- | ---------------------------- | ------- | ------------------------------------------------------------------- |
| `active`  | `MaybeRef<boolean>`          | —       | Whether the layer is active and should be part of the stack.        |
| `targets` | `Ref<HTMLElement \| null>[]` | `[]`    | Elements belonging to the layer.                                    |
| `modal`   | `MaybeRef<boolean>`          | `false` | Whether this layer blocks outside interactions for layers below it. |

#### Return value

| Property                      | Type                        | Description                                                             |
| ----------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| `isTopLayer`                  | `Readonly<Ref<boolean>>`    | Whether this layer is the topmost active layer.                         |
| `acceptsOutsideClick(target)` | `(target: Node) => boolean` | Determines whether an outside interaction can be handled by this layer. |

::: tip Layer coordination
`useLayer` does not register keyboard or pointer event listeners itself. It provides the information needed by interaction utilities or custom components to coordinate those events.

For example, `useEscape`, `useOutsideClick` and `useDismiss` can use a layer to avoid handling interactions intended for an element above them.
:::

## Related

- [State utilities](/core/utilities/state)
- [Interaction utilities](/core/utilities/interaction)
- [Core overview](/core/)
