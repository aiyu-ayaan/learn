# Move: why a String has one owner

30 s, 1920 x 1080, 30 fps, silent. Opens or sums up lesson `own-03`.

**Storylines considered**

1. Two owners (chosen). Show the bug first: two owners free the same text twice. Then show the move that prevents it. The trace player cannot show this, because the program with the bug never runs.
2. One key, one room. An everyday comparison. Rejected: the learner has to translate it back to memory.
3. The cost of copying. A very long text makes copying slow. Rejected: this explains why the copy is shallow, not why `s1` stops working.

**Look.** Same shapes and colours as the site. One 60 px square is one byte, so a String is 8 by 3 squares. Banned: camera moves, glow, idle motion, sliding titles, colour without a label.

| Time | Picture | Text |
| --- | --- | --- |
| 0 to 5 | `s1`, its text, arrow, owner tab | s1 owns the text on the heap. |
| 5 to 9 | 24 bytes copied from `s1` to `s2` | let s2 = s1 copies only ptr, len and cap. |
| 9 to 12 | Two arrows, one text | Now two variables point at the same text. |
| 12 to 18 | Two tabs. `s1` frees, then `s2` frees again | If both owned it, both would free it. |
| 18 to 23.5 | Text returns. The tab travels, `s1` becomes an outline | So Rust moves ownership. s1 can no longer be used. |
| 23.5 to 30 | `s2` ends, the text is freed | When s2 ends, the text is freed. Once. |

**Transcript.** The text column above, in order.
