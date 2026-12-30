// Manage seasons: npm run season -- <command>. Run it with no command to see the list.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const home = 'src/seasons';
const [command = 'list', id, ...rest] = process.argv.slice(2);
const file = (name) => join(home, name, 'season.json');
const read = (name) => JSON.parse(readFileSync(file(name), 'utf8'));
const write = (name, data) => writeFileSync(file(name), `${JSON.stringify(data, null, 2)}\n`);
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
const known = () => {
  if (!id || !existsSync(file(id))) stop(`No season called "${id ?? ''}". Run "npm run season" to see the list.`);
};
const checkDates = ([from, to]) => {
  const valid = (date) => /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date ?? '');
  if (!valid(from) || !valid(to)) stop('Give two dates as month-day, for example 12-15 12-27.');
  return { from, to };
};
const list = () => {
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(5, 10);
  const names = readdirSync(home, { withFileTypes: true }).filter((entry) => entry.isDirectory() && existsSync(file(entry.name))).map((entry) => entry.name);
  for (const name of names) {
    const { on, from, to } = read(name);
    const live = from <= to ? today >= from && today <= to : today >= from || today <= to;
    console.log(`${name.padEnd(16)} ${from} to ${to}   ${on ? (live ? 'on, showing now' : 'on, waiting for its dates') : 'off'}`);
  }
};

if (command === 'on' || command === 'off') {
  known();
  write(id, { ...read(id), on: command === 'on' });
} else if (command === 'dates') {
  known();
  write(id, { ...read(id), ...checkDates(rest) });
} else if (command === 'remove') {
  if (!/^[a-z0-9-]+$/.test(id ?? '')) stop('Name the season to remove.');
  known();
  rmSync(join(home, id), { recursive: true });
} else if (command === 'add') {
  if (!/^[a-z][a-z0-9-]*$/.test(id ?? '')) stop('Use a short lower-case name, for example christmas.');
  if (existsSync(join(home, id))) stop(`"${id}" already exists.`);
  const dates = checkDates(rest);
  const name = id.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
  mkdirSync(join(home, id));
  // Starts switched off, so an unfinished season can never go live by accident.
  write(id, { name, on: false, ...dates });
  writeFileSync(join(home, id, 'Page.astro'), `<canvas class="${id}-sky" data-${id}-sky aria-hidden="true"></canvas>

<style>
  .${id}-sky { display: none; }

  :global(html[data-season='${id}']) .${id}-sky {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 50;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
</style>

<script>
  import { reducedMotion } from '../kit/stage';

  const sky = document.querySelector<HTMLCanvasElement>('[data-${id}-sky]');
  if (document.documentElement.dataset.season === '${id}' && sky && !reducedMotion()) {
    void import('./show').then(({ play }) => play(sky));
  }
</script>
`);
  writeFileSync(join(home, id, 'show.ts'), `import { createStage } from '../kit/stage';

export const play = (sky: HTMLCanvasElement) => {
  createStage({
    canvas: sky,
    host: sky,
    open: () => {},
    // Draw one frame with stage.c. Return 0 to keep drawing, or seconds to rest.
    paint: () => 60,
  });
};
`);
} else if (command !== 'list') {
  stop('Commands: list, on <name>, off <name>, dates <name> <from> <to>, add <name> <from> <to>, remove <name>');
}
list();
