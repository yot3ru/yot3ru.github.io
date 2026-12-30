/**
 * Every folder in here with a `season.json` is a season. Add a folder to add one, delete it to
 * remove one. Nothing outside the folder needs to change. See README.md.
 */
export interface Season {
  id: string;
  from: string;
  to: string;
}

interface SeasonFile {
  name: string;
  on: boolean;
  from: string;
  to: string;
}

const files = import.meta.glob<{ default: SeasonFile }>('./*/season.json', { eager: true });
export const folderOf = (path: string) => path.split('/')[1];

export const seasons: Season[] = Object.entries(files)
  .filter(([, file]) => file.default.on)
  .map(([path, file]) => {
    const { from, to } = file.default;
    if (![from, to].every((date) => /^\d{2}-\d{2}$/.test(date))) {
      throw new Error(`${path}: "from" and "to" must look like "12-25" (month-day).`);
    }
    return { id: folderOf(path), from, to };
  });

export const isOn = (path: string) => seasons.some((season) => season.id === folderOf(path));
