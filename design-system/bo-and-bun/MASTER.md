# Bo & Bun design system (as built)

The search tool suggested brutalism with red and gold. That was set aside in favour of materials taken
from the restaurant itself: the rose velvet banquette, bottle-green bar, bell lamps, arched windows and red door.

| Token | Value | Use |
|---|---|---|
| `--black` | #000000 | Header and footer, matching the logo tile |
| `--gold` | #DAB43F | Sampled from the logo. Primary action, What's On |
| `--rose` | #CF9898 | Velvet. Hero seat, Questions |
| `--green` | #14291F | Story, Find Us |
| `--red` | #4A0D0B | District 1 |
| `--plaster` | #D5D3CF | Menu |

- Type: Josefin Sans (the face on the printed menus) for display and UI, Newsreader (the original site's serif) for text.
- Layout: every section is `100svh - header`. Shape motif: the arched window.
- Copy: one short line per idea. Cut before adding. Allergens, prices and hours are never cut.
- Motion: one idea per section, always a shape from the restaurant. Lamp bells open into arched windows, an oval platter widens into the table, the red door opens, a bun becomes the photo, the last door stands ajar, then opens onto the room.
- Find Us is arriving at the door: the street name, a large house number that rolls 20, 22, 24, 26, and the arched door standing on the footer. Below it the day is drawn to scale as one line (happy hour in rose, elapsed time in gold, a rise at the present time in Bali). Contact links lead with a verb: Call, Message, Write, Eat at home.
- Section changes: `components/Edge.tsx` grows the next section's colour out of the bottom edge. It is flat at rest, so a landed screen is never covered.
- Morphs: `morphIn` in `lib/motion.ts` scrubs a clip path between two outlines from `lib/shapes.ts`. Both outlines need the same commands in the same order.
- Held sections: District 1 and Questions stay on screen (`position: sticky`) while the scroll drives them. `data-snap={n}` gives the number of resting places. In Questions each question has its own ScrollTrigger; clicks and arrow keys scroll to its stop through `jumpTo` in `lib/scroll.ts`. The scroll length in `.asks` assumes 6 questions.
- Highlights flow (`flowTo`): the near edge leaves first, the far edge catches up. Used by the nav line and the menu tabs.
- Headings: letters rise and thicken in three weight steps. Never tween font weight continuously, it builds a font instance per frame.
- Photos: fade with opacity. No animated `filter` or `mask`. `lib/warm.ts` pre-compiles the paint programs, so add a sample there when introducing a new paint combination.
- 3D: `components/LampScene.tsx`, rendered on demand so it stops when the lamps come to rest.
- Reduced motion: no swing, no scrubbed scroll, no held section.
