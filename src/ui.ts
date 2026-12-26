// Templates only receive game text, numbers and labels from the bundled catalog.
export const num = (n: number) => String(n).padStart(2, '0')
export const button = (op: string, label: string, value: string | number = '', cls = '', disabled = false) =>
  `<button type="button" data-op="${op}" data-v="${value}" class="${cls}" ${disabled ? 'disabled' : ''} ${['filter', 'rate', 'freight', 'build'].includes(op) ? 'aria-pressed="' + cls.includes('selected') + '"' : ''}>${label}</button>`
export const box = (html: string, cls = 'card') => `<div class="${cls}">${html}</div>`
export const between = (left: string, right: string) => box(left + right, 'between')
export const small = (value: string) => `<small>${value}</small>`
export const cap = (value: string) => `<span class="cap">${value}</span>`
export const signed = (n: number) => (n < 0 ? '−' + Math.abs(n) : n > 0 ? '+' + n : '0')
export const option = (n: number, label: string, target?: number, off = false, cls = '') =>
  button('move', label, n, cls + (target === n ? ' cue' : ''), off || (target !== undefined && target !== n))
export function table(headings: string[], rows: (string | number)[][], current = -1) {
  return `<table><thead><tr>${headings.map((x) => '<th>' + x + '</th>').join('')}</tr></thead><tbody>${rows
    .map(
      (r, i) =>
        '<tr class="' +
        (i === current ? 'current' : '') +
        '">' +
        r.map((v) => '<td>' + v + '</td>').join('') +
        '</tr>',
    )
    .join('')}</tbody></table>`
}
// One browser history entry per open sheet. Changing a filter stays within it.
let popping = false
export function bindPanels(sheet: HTMLDialogElement) {
  window.addEventListener('popstate', () => {
    if (popping) {
      popping = false
      if (sheet.open) window.history.pushState({ sheet: true }, '')
    } else if (sheet.open) sheet.close()
  })
  sheet.addEventListener('close', () => {
    if (!sheet.open && window.history.state?.sheet && !popping) {
      popping = true
      window.history.back()
    }
  })
}

let remembered: { key: string; top: number } | undefined
export function modal(title: string, content: string, focus?: string, key?: string) {
  const sheet = document.querySelector('dialog')!
  sheet.innerHTML = `<div class="sheet-head"><h2 id="sheet-title">${title}</h2>${button('close', 'Close')}</div><div class="sheet-body">${content}</div>`
  if (!sheet.open) {
    if (!popping && !window.history.state?.sheet) window.history.pushState({ sheet: true }, '')
    sheet.showModal()
  }
  sheet.onscroll = null
  sheet.scrollTop = 0
  const anchor = focus && sheet.querySelector<HTMLElement>(focus)
  if (anchor)
    sheet.scrollTop = Math.max(
      0,
      anchor.getBoundingClientRect().top -
        sheet.querySelector('.sheet-head')!.getBoundingClientRect().bottom -
        8,
    )
  if (key) {
    if (remembered?.key === key) sheet.scrollTop = remembered.top
    remembered = { key, top: sheet.scrollTop }
    sheet.onscroll = () => {
      if (sheet.open) remembered = { key, top: sheet.scrollTop }
    }
  }
}
