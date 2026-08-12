# Design token contract

`src/styles/theme.ts` is the only source of colour, spacing, radius, and breakpoint values.
Components read them through the Emotion theme (`({ theme }) => theme.…`). A literal colour or pixel
value in a component is a defect: change the token instead.

Final visual design, branding, and the logo are out of scope for the foundation. These tokens carry
the shell only, and their values are expected to change once the visual design lands — call sites
must not.

## Breakpoints

| Token | Value | Meaning |
| --- | --- | --- |
| `breakpoints.mobile` | 360 | Mobile floor of the supported client baseline |
| `breakpoints.desktop` | 1280 | Desktop reference width |
| `media.desktop` | `@media (min-width: 1280px)` | The only media query the shell uses |

Between the floor and the reference the shell must not produce horizontal page overflow. The
navigation wraps rather than scrolling sideways.

## Colours

The scheme is one muted violet family: `background` is the primary tint, `accent` is its saturated
counterpart, and the notice is the single warm-red departure that marks a degraded state.

| Token | Value | Used for |
| --- | --- | --- |
| `colors.background` | `#d4cadb` | Document background — the primary tint |
| `colors.surface` | `#f7f4f9` | Navigation bar, cards, raised areas |
| `colors.text` | `#241d29` | Body text |
| `colors.muted` | `#4f4358` | Secondary text such as empty states |
| `colors.accent` | `#745b87` | Banner background, current navigation item |
| `colors.accentContrast` | `#ffffff` | Text on `accent` |
| `colors.focus` | `#3f2f4b` | Focus outline |
| `colors.noticeBackground` | `#7b4152` | Offline notice background |
| `colors.noticeText` | `#ffffff` | Offline notice text |
| `colors.border` | `#7d6c8a` | Hairlines and dashed empty-state borders |

WCAG 2.2 AA is the conformance target, so every text-on-background pair above must stay at or above
4.5:1 and the focus outline at or above 3:1 against both surfaces it sits on. Changing a colour means
rechecking its pairs. Measured for the values above:

| Pair | Ratio |
| --- | --- |
| `text` on `background` | 10.35:1 |
| `text` on `surface` | 15.02:1 |
| `muted` on `background` | 5.83:1 |
| `muted` on `surface` | 8.46:1 |
| `accentContrast` on `accent` | 5.85:1 |
| `noticeText` on `noticeBackground` | 7.72:1 |
| `focus` on `background` | 7.72:1 |
| `focus` on `surface` | 11.20:1 |
| `border` on `background` | 3.03:1 |
| `border` on `surface` | 4.39:1 |

`border` clears 3:1 against both, so the hairline and the dashed empty-state outline stay visible as
non-text UI. `focus` reaches only 2.09:1 against `accent`, which is acceptable because the outline is
drawn outside the element with a 2 px offset: even on the `accent`-filled current navigation item it
lands on `surface`. An inset focus ring would need a different colour.

## Spacing

`spacing.xs` `0.25rem`, `sm` `0.5rem`, `md` `1rem`, `lg` `1.5rem`, `xl` `2rem`. Use these for margin,
padding, and gap. `rem` keeps spacing responsive to the user's font size.

## Radii and type

`radii.sm` `0.25rem` for controls, `radii.md` `0.5rem` for panels. `fontFamily` is one system stack;
the shell ships no web font.
