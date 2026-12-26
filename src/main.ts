import { showSeals } from './board.ts'
import { start } from './frame/start.ts'
import './style.css'
import './theme.css'
import './play.css'
import { icon, label } from './icons.ts'
import { name, id, title, unit, limit, cases, guide, goal, help, lessons, line, practice } from './content.ts'
import { apply, type Action, type Scenario, type State } from './rules.ts'
import { board, progress, result, reference, history, labels, extraRules } from './board.ts'
import { box, button, between, small, cap, modal, num, bindPanels } from './ui.ts'
import { empty, feelings, key, logRun, replay, restore, same, type Save } from './save.ts'

start()

const header = document.querySelector('header')!
const main = document.querySelector('main')!
const footer = document.querySelector('footer')!
const dialog = document.querySelector('dialog')!
bindPanels(dialog)
const notice = document.getElementById('notice')!
let data: Save
let warning = ''
try {
  data = restore(localStorage.getItem(key))
} catch {
  data = empty()
  warning = 'Could not read your save. This session will stay in this tab only.'
}
function save() {
  if (warning) return
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    warning = 'Storage is unavailable. Keep this tab open to retain progress.'
  }
}

const current = () => data.records[data.index]!
const practiceCase = () => practice[data.exercise]!
function scenario(): Scenario {
  if (data.mode === 'guide') return guide
  if (data.mode === 'practice') return practiceCase().scenario
  return cases[data.index]!
}
const path = () => (data.mode === 'challenge' ? current().path : data.training)
function position(): State {
  const s = replay(scenario(), path())
  return s
}
const target = () => (data.mode === 'guide' ? line[path().length] : undefined)
const caseLabel = (i: number) => 'Case ' + num(i + 1)
const journal = () => button('history', label('history', labels.journal), '', '', !path().length)
const warningText = () => (warning ? box(warning, 'warning') : '')
const caseStatus = (i: number) => {
  const r = data.records[i]!
  if (!r.path.length) return 'Play'
  return replay(cases[i]!, r.path).status === 'live' ? 'Resume' : 'Review'
}

function home() {
  const solved = data.records.filter((r) => r.won).length
  const i = data.index
  const next = data.records.findIndex((r) => !r.won)
  const recent = caseStatus(i)
  const offer = recent === 'Review' && current().won && next >= 0 ? next : i
  const start = caseStatus(offer)
  const action = start === 'Resume' ? 'Resume case' : start === 'Review' ? 'Review case' : 'Play case'
  const currentLabel =
    start === 'Resume'
      ? progress(replay(cases[offer]!, data.records[offer]!.path))
      : limit + ' ' + unit.toLowerCase() + 's' + labels.unitSuffix
  const teach = !data.tutorial && !solved && start === 'Play' && !data.records.some((r) => r.path.length)
  const play = button(
    'play',
    '<span>' +
      action +
      ' ' +
      num(offer + 1) +
      '</span>' +
      small(currentLabel + (start === 'Review' ? '' : '<br>Taps enact laws')) +
      icon('arrow'),
    offer,
    teach ? 'launch' : 'launch primary',
  )
  const lesson = button(
    'guide',
    label('lesson', data.tutorial ? 'Replay guide' : 'Learn to play') + small('Guided game'),
    '',
    teach ? 'primary' : '',
  )
  const warmup = button('workshop', label('practice', 'Practice') + small('Undo freely'))
  const progressBar = box(`<i style="width:${(solved * 100) / cases.length}%"></i>`, 'score-bar')
  const book = button(
    'cases',
    icon('cases') +
      box(
        between('<b>Casebook</b>', small(solved + ' / ' + cases.length + ' solved')) + progressBar,
        'book-progress',
      ) +
      icon('next'),
    '',
    'open-book',
  )
  header.innerHTML = box(
    '<span class="brand">' + icon('moon') + 'Small Hours</span>' + button('rules', label('book', 'Rules')),
    'top',
  )
  main.innerHTML = `<div class="landing">
   <div class="art" aria-hidden="true"></div>
   <div class="front">
    <div class="cover-title">
     <h1>${name}</h1>
     <div class="subtitle">${title}</div>
    </div>
    <div class="flourish" aria-hidden="true">${icon('star')}</div>
    <p>${goal}</p>
    ${warningText()}
    <div class="actions">${teach ? box(lesson + warmup, 'grid') + play : play + box(lesson + warmup, 'grid')}${book}</div>
   </div>
 </div>`
  footer.innerHTML = box(
    button('log', label('log', 'Playtest record'), '', 'plain') +
      small(warning ? 'Session only' : label('check', 'Saved locally')),
    'footnote',
  )
}

type Filter = 'all' | 'open' | 'solved'
function chooseCase(filter: Filter = 'all') {
  const solved = data.records.filter((r) => r.won).length
  const tabs = box(
    (['all', 'open', 'solved'] as const)
      .map((v, i) => button('filter', ['All', 'Unsolved', 'Solved'][i]!, v, v === filter ? 'selected' : ''))
      .join(''),
    'filters',
  )
  const ranges: [number, number][] =
    cases.length === 48
      ? [
          [0, 24],
          [24, 48],
        ]
      : [[0, cases.length]]
  const groups = ranges
    .map(([a, b], j) => {
      const tiles = cases
        .slice(a, b)
        .map((_, k) => {
          const i = a + k
          const r = data.records[i]!
          if (filter !== 'all' && r.won !== (filter === 'solved')) return ''
          const state = r.won
            ? 'Solved'
            : !r.path.length
              ? 'New'
              : caseStatus(i) === 'Review'
                ? 'Review'
                : 'Resume'
          return button(
            'play',
            num(i + 1) + small(state),
            i,
            (r.won ? 'solved' : r.path.length ? 'started' : '') + (i === data.index ? ' recent' : ''),
          )
        })
        .join('')
      return tiles
        ? (cases.length === 48 ? '<h3>' + (j ? 'New' : 'Original') + ' charters</h3>' : '') +
            box(tiles, 'tiles')
        : ''
    })
    .join('')
  modal(
    'Casebook',
    between(cap(solved + ' of ' + cases.length + ' solved'), small('Play in any order')) +
      tabs +
      (groups || '<p>' + (solved ? 'Every case is solved.' : 'No solved cases yet.') + '</p>'),
  )
}

function workshop() {
  modal(
    'Practice endings',
    '<p>Take over a game in progress. Choose freely and undo back to the opening position. Practice is separate from challenges.</p>' +
      practice
        .map((p, i) =>
          button(
            'practice',
            cap('Practice ' + (i + 1) + (data.practiced[i] ? ' · Solved' : '')) + small(p.hint),
            i,
            'example',
          ),
        )
        .join(''),
  )
}
function latest() {
  const run = data.log.at(-1)
  return run && run.case === data.index + 1 && run.attempt === current().attempts && same(run.path, path())
    ? run
    : undefined
}
function ending(s: State) {
  const win = s.status === 'won'
  const outro = result(s)
  let buttons = '',
    feedback = ''
  if (data.mode === 'guide') {
    buttons =
      button('practice', 'Try a short ending　→', 0, 'primary') +
      button('play', 'Go to case ' + num(data.index + 1), data.index)
  } else if (data.mode === 'practice') {
    const next = data.exercise + 1
    buttons =
      (win
        ? practice[next]
          ? button('practice', 'Second practice　→', next, 'primary')
          : button('play', 'Go to case ' + num(data.index + 1), data.index, 'primary')
        : button('undo', 'Undo last move', '', 'primary')) + button('reset', 'Replay practice')
  } else {
    const next = data.records.findIndex((r) => !r.won)
    if (win && next >= 0)
      buttons += button('play', 'Next unsolved · ' + num(next + 1) + '　→', next, 'primary')
    buttons += button('reset', win ? 'Play again' : 'Try again', '', win ? '' : 'primary')
    feedback = small('Attempts · ' + current().attempts + '　 First round · ' + current().first)
    const run = latest()
    if (run)
      feedback += box(
        cap('How did it feel? · Optional') +
          box(
            feelings.map((v, i) => button('rate', v, i, run.feeling === v ? 'selected' : '')).join(''),
            'grid',
          ) +
          small('Saved in your local playtest record.'),
        'feedback',
      )
  }
  const heading = win
    ? data.mode === 'guide'
      ? 'Lesson complete'
      : data.mode === 'practice'
        ? 'Practice complete'
        : labels.win
    : 'Run ended'
  return (
    box(
      cap(
        (data.mode === 'challenge' ? caseLabel(data.index) : name) +
          (win ? ' · Success' : ' · Round complete'),
      ) +
        '<h2>' +
        heading +
        '</h2><p>' +
        outro.reason +
        '</p>',
      'ending',
    ) +
    outro.details +
    box(buttons + journal() + button('cases', 'Casebook', '', 'plain'), 'menu') +
    box(feedback, 'center')
  )
}
function play() {
  const s = position(),
    live = s.status === 'live',
    isGuide = data.mode === 'guide',
    warm = data.mode === 'practice'
  const turn = live ? progress(s) : s.status === 'won' ? 'Complete' : 'Run ended'
  const tag = isGuide
    ? cap('Guided game')
    : warm
      ? button('workshop', 'Practice ' + (data.exercise + 1) + icon('down'))
      : button('cases', caseLabel(data.index) + icon('down'))
  header.innerHTML = box(
    button('home', label('home', 'Home')) +
      (live ? box(tag + small(turn), 'turn-tag') : tag) +
      button('rules', label('book', 'Rules')),
    'top',
  )
  const intro =
    live && isGuide
      ? box(
          cap('Step ' + (path().length + 1) + '/' + lessons.length) + '<p>' + lessons[path().length] + '</p>',
          'coach',
        )
      : live && warm
        ? box(cap('Practice · Undo available') + '<p>' + practiceCase().hint + '</p>', 'coach')
        : ''
  const ticks = Array.from(
    { length: limit },
    (_, i) => `<i class="${i < s.t - 1 ? 'done' : i === s.t - 1 ? 'now' : ''}"></i>`,
  ).join('')
  const heading = `<div class="mast"><h1>${name}</h1>${cap(turn)}<div class="meter" aria-hidden="true">${ticks}</div></div>`
  main.innerHTML = box(
    (live ? heading : '') + warningText() + intro + (live ? board(s, target()) : ending(s)),
    live ? 'page live' + (isGuide ? ' guided' : warm ? ' practice' : '') : 'page finish',
  )
  const restart = warm
    ? button('undo', label('undo', 'Undo'), '', '', path().length <= practiceCase().prefix.length)
    : button('restart', label('restart', 'Restart'), '', '', !path().length)
  footer.innerHTML = live
    ? box(journal() + restart + button('reference', label('book', labels.reference)), 'tools')
    : ''
  notice.textContent = turn + (isGuide && live ? '. ' + lessons[path().length] : '')
}
function draw(up = true) {
  document.getElementById('app')!.classList.toggle('cover', data.mode === 'home')
  if (data.mode === 'home') home()
  else play()
  if (up) main.scrollTop = 0
}
function refresh() {
  save()
  draw()
}
function openCase(i: number) {
  data.index = i
  data.mode = 'challenge'
  data.training = []
  refresh()
}
function exercise(i: number) {
  data.mode = 'practice'
  data.exercise = i
  data.training = practiceCase().prefix.slice()
  refresh()
}
function lesson() {
  data.mode = 'guide'
  data.training = []
  refresh()
}
function reset() {
  if (data.mode === 'guide') return lesson()
  if (data.mode === 'practice') return exercise(data.exercise)
  if (current().path.length && position().status === 'live') logRun(data, 'abandoned')
  current().path = []
  refresh()
}
function commit(a: Action) {
  if (data.mode === 'guide' && !same(a, target())) return
  const next = apply(position(), a)
  path().push(a)
  if (data.mode === 'challenge' && next.status !== 'live') logRun(data, next.status)
  if (data.mode === 'guide' && next.status === 'won') data.tutorial = true
  if (data.mode === 'practice' && next.status === 'won') data.practiced[data.exercise] = true
  refresh()
}

function playtest() {
  modal(
    'Playtest record',
    '<p>The last 100 finished or restarted challenges stay in this browser. Each record includes the case, attempt, moves, result and optional reaction. Practice and guided games are excluded.</p>' +
      button(
        'download',
        'Download ' + data.log.length + ' runs · JSON',
        '',
        'primary full',
        !data.log.length,
      ) +
      data.log
        .slice()
        .reverse()
        .map((r) =>
          box(
            between(caseLabel(r.case - 1) + ' · Attempt ' + r.attempt, cap(r.outcome)) +
              (r.feeling ? small(r.feeling) : ''),
          ),
        )
        .join(''),
  )
}
function download() {
  const json = JSON.stringify({ edition: 5, game: id, runs: data.log }, null, 2)
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  a.download = id + '-playtest.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
// A replacement ballot can land under the same finger. Allow keyboard
// activation and quick taps on a different law without a global delay.
let vote: { time: number; x: number; y: number } | undefined
document.addEventListener('click', (event) => {
  const el =
    event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button[data-op]') : null
  if (!el || el.disabled) return
  if (el.dataset.op === 'filter') {
    chooseCase(el.dataset.v as Filter)
    dialog.querySelector<HTMLButtonElement>('.filters .selected')?.focus({ preventScroll: true })
    return
  }
  const n = Number(el.dataset.v)
  if (dialog.open) dialog.close()
  switch (el.dataset.op) {
    case 'close':
      return
    case 'home':
      data.mode = 'home'
      data.training = []
      return refresh()
    case 'cases':
      return chooseCase()
    case 'play':
      return openCase(n)
    case 'guide':
      return lesson()
    case 'workshop':
      return workshop()
    case 'practice':
      return exercise(n)
    case 'move': {
      if (event.isTrusted && event.detail) {
        const { timeStamp: time, clientX: x, clientY: y } = event
        if (vote && time - vote.time < 380 && Math.hypot(x - vote.x, y - vote.y) < 30) {
          vote.time = time
          notice.textContent = 'Repeat tap ignored. ' + progress(position())
          return
        }
        commit(n)
        // Start the grace period only after the new ballot exists. Queued
        // touches carry their original timestamps even on a busy device.
        vote = { time: performance.now(), x, y }
        return
      }
      return commit(n)
    }
    case 'undo':
      if (data.mode === 'practice' && path().length > practiceCase().prefix.length) {
        path().pop()
        refresh()
      }
      return
    case 'restart':
      return modal(
        'Restart this run?',
        '<p>Return to the same opening. A challenge in progress will count as an abandoned attempt.</p>' +
          box(button('close', 'Keep playing') + button('reset', 'Restart', '', 'primary'), 'grid'),
      )
    case 'reset':
      return reset()
    case 'rules':
      return modal(
        'How to play',
        help +
          extraRules +
          '<h3>Practice and progress</h3><p>Practice endings let you undo. Challenges save every committed move separately. You can restart or switch cases at any time. Clearing site data removes your records.</p>',
      )
    case 'seals':
      return showSeals(position())
    case 'reference':
      return modal(
        labels.reference,
        reference(position(), path()),
        '.sheet-body .coach',
        [data.mode, data.index, data.exercise, path()].join('/'),
      )
    case 'history':
      return modal(labels.journal, history(scenario(), path()))
    case 'log':
      return playtest()
    case 'download':
      return download()
    case 'rate': {
      const run = latest()
      if (run) {
        run.feeling = run.feeling === feelings[n] ? undefined : feelings[n]
        save()
        draw(false)
      }
      return
    }
  }
})
draw()
