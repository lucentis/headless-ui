# Changelog

All notable changes to `@lucentis/headless-ui-core` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Until `1.0`, breaking changes bump the minor version.

## [0.1.0] - Unreleased

Initial release.

### Added

- Component APIs: `useButton`, `useSeparator`, `useAlert`, `useCollapsible`, `useAccordion`, `useAccordionItem`, `useTabs`, `useTabsTrigger`, `useTabsPanel`, `useDialog`, `useTooltip`, `usePopover`, `useMenu`, `useMenuItem`, `useListbox`, `useListboxOption`, `useSelect`, `useSelectOption`.
- Context functions for every compound family (`provideXContext`, `useXContext`).
- Utilities: `useControllableState`, `useOpenState`, `usePresence`, `useDisabled`, `useId`, `useEscape`, `useOutsideClick`, `useDismiss`, `useFocusTrap`, `useScrollLock`.
- Application-wide configuration through `provideConfig` and `useConfig`.
