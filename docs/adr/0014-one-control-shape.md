# 14. One corner shape for every control

**Status:** Accepted (2026-12-25). Changes point 8 of [ADR 0010](./0010-editorial-visual-language.md).

## Context

ADR 0010 made buttons and chips pills and said nothing about fields, so one component showed 8 px fields beside fully round buttons. It read as a mistake.

## Decision

- Every button, field, chip, segmented control and day uses `--tui-radius-control` (12 px).
- Popovers and floating bars use `--tui-radius-lg` (18 px). Small tags and list rows use `--tui-radius-sm` (8 px).
- Nothing is a pill. Only a true circle (status ring, dot) is round.

## Rejected

- **Everything pill:** a field or card that wraps to two lines becomes a blob.
- **Everything 8 px:** reads as a business tool, far from the 18 px cards.

## Consequences

An app that wants pills sets one token. `--tui-radius-full` stays public but no component uses it.
