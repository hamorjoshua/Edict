// Original line icons share the same 24-unit grid. Buttons provide their text labels.
const paths = {
  moon: 'M20 14A8.7 8.7 0 0 1 10 3a9 9 0 1 0 10 11ZM18 2v6m-3-3h6M13 9v3m-1.5-1.5h3',
  home: 'M3 10 12 3l9 7M5 9v11h5v-6h4v6h5V9',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  history: 'M3 11A9 9 0 1 1 5 18M3 5v6h6M12 7v5l4 2',
  cases: 'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m4-13h4m-4 4h3',
  undo: 'M9 5 3 11l6 6M4 11h10q7 0 7 8',
  restart: 'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
  lesson: 'M2 9l10-5 10 5-10 5Zm4 3v5q6 5 12 0v-5m4-3v7',
  practice:
    'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20Zm0-4a6 6 0 1 1 0-12 6 6 0 0 1 0 12Zm0-5a1 1 0 1 1 0-2 1 1 0 1 1 0 2Z',
  log: 'M6 3h12a2 2 0 0 1 2 2v16H4V5a2 2 0 0 1 2-2ZM8 8h8m-8 4h8m-8 4h5',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  next: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  check: 'm4 12 5 5L20 6',
  star: 'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z',
}
export const icon = (key: keyof typeof paths) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`
export const label = (key: keyof typeof paths, text: string) => icon(key) + '<span>' + text + '</span>'

// Zero-based, row-major cells in the illustrated sheet. Adjacent text names every image.
export function sprite(i: number) {
  const col = i % 3,
    row = Math.floor(i / 3)
  return `<i class="sprite" aria-hidden="true" style="background-position:${(100 * col) / (3 - 1)}% ${(100 * row) / (3 - 1)}%"></i>`
}
