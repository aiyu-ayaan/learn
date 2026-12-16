// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "Aware UTC datetime",
    code: "from datetime import datetime, timezone\nt = datetime(2026, 6, 15, 14, 30, tzinfo=timezone.utc)\nprint(t.isoformat())",
    result: "2026-06-15T14:30:00+00:00",
    say: "An aware datetime carries its offset (+00:00), so it names one exact instant.",
  },
  {
    name: "Convert time zones",
    code: "from datetime import datetime, timezone\nfrom zoneinfo import ZoneInfo\nt = datetime(2026, 6, 15, 14, 30, tzinfo=timezone.utc)\nny = t.astimezone(ZoneInfo('America/New_York'))\ntokyo = t.astimezone(ZoneInfo('Asia/Tokyo'))\nprint(ny.isoformat())\nprint(tokyo.isoformat())\nprint(ny == tokyo)",
    result: "2026-06-15T10:30:00-04:00\n2026-06-15T23:30:00+09:00\nTrue",
    say: "astimezone changes the clock reading and offset, but both still represent the same instant so == is True.",
  },
  {
    name: "timedelta arithmetic",
    code: "from datetime import datetime, timedelta, timezone\nt = datetime(2026, 6, 15, 14, 30, tzinfo=timezone.utc)\nlater = t + timedelta(days=2, hours=5)\nprint(later.isoformat())\nprint(later - t)",
    result: "2026-06-17T19:30:00+00:00\n2 days, 5:00:00",
    say: "Adding a timedelta gives a new datetime; subtracting two datetimes gives a timedelta.",
  },
  {
    name: "Parse and format",
    code: "from datetime import datetime\nz = datetime.fromisoformat('2026-06-15T14:30:00Z')\nprint(repr(z))\nparsed = datetime.strptime('2026-06-15 09:45', '%Y-%m-%d %H:%M')\nprint(parsed.strftime('%d %b %Y'))",
    result: "datetime.datetime(2026, 6, 15, 14, 30, tzinfo=datetime.timezone.utc)\n15 Jun 2026",
    say: "fromisoformat reads ISO 8601 strings including Z for UTC; strptime and strftime handle custom formats.",
  },
  {
    name: "DST wall-clock surprise",
    code: "from datetime import datetime, timedelta, timezone\nfrom zoneinfo import ZoneInfo\nny = ZoneInfo('America/New_York')\nt = datetime(2026, 3, 8, 1, 30, tzinfo=ny)\nprint((t + timedelta(hours=1)).isoformat())\nprint((t.astimezone(timezone.utc) + timedelta(hours=1)).astimezone(ny).isoformat())",
    result: "2026-03-08T02:30:00-05:00\n2026-03-08T03:30:00-04:00",
    say: "Adding timedelta directly keeps the same tzinfo without crossing DST; convert to UTC first for elapsed time.",
  },
];
