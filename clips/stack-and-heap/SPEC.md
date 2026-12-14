# The stack and the heap

26 s, 1920 x 1080, 30 fps, silent. Used in lesson `fnd-04`.

**Storylines considered**

1. One program, two places (chosen). A frame comes and goes, then a value that must grow needs another place.
2. A pile of plates and a storage room. Rejected: the learner has to translate it back to memory.
3. A race between the two. Rejected: it explains speed, not why the heap exists.

**Look.** Same shapes as the trace player. One 60 px square is one byte. Banned: camera moves, glow, idle motion, sliding titles, colour without a label.

| Time | Picture | Text |
| --- | --- | --- |
| 0 to 6 | The frame of `main`, then the frame of `square` | Each call puts a frame on the stack. |
| 6 to 10.5 | The frame of `square` lifts away | When the call returns, its frame is removed. |
| 10.5 to 16 | A text on the heap grows | A value that must grow or live longer goes on the heap. |
| 16 to 20.5 | A String on the stack, and an arrow | The stack keeps only its address. |
| 20.5 to 26 | The String ends, then the text is freed | When the owner ends, Rust frees the heap value too. |

**Transcript.** The text column above, in order.
