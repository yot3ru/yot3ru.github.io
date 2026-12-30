# Seasons

Each season is one folder. It turns itself on and off by date, every year, in Colombo time.

| To do this | Run |
|---|---|
| See every season | `npm run season` |
| Switch one off or on | `npm run season off new-year` / `npm run season on new-year` |
| Change its dates | `npm run season dates new-year 12-28 01-07` |
| Start a new one | `npm run season add christmas 12-15 12-27` |
| Delete one | `npm run season remove christmas` |

A new season starts switched off, so an unfinished one can never go live by accident.
Preview any season on any day with `?season=new-year`, or the plain site with `?season=off`.
If two date ranges overlap, the first folder alphabetically wins.

## Inside a season

```
new-year/
  season.json   dates and on/off switch
  Hero.astro    what appears in the hero (optional)
  Page.astro    what covers the whole page, e.g. snow (optional)
  show.ts       the animation, downloaded only while the season is on
```

Nothing outside the folder needs to change. Shared parts live in `kit/`: the stage (waits for the
loader, stops off screen, sleeps when idle, adapts to slow devices), the LUFI star, and small maths helpers.

A season's root element starts hidden and shows only for its own name:

```css
.snow { display: none; }
:global(html[data-season='christmas']) .snow { display: block; }
```
