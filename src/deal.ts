import { accounts } from './catalog.ts'
import type { State } from './rules.ts'
import { signed } from './ui.ts'

// All motion is presentation only. The vote has already been saved before we start.
const cards = (ballot: HTMLElement) =>
  [...ballot.querySelectorAll<HTMLButtonElement>('.law')].filter((card) => card.getClientRects().length)

function offset(from: HTMLElement, to: HTMLElement) {
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  return [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2] as const
}

function collect(ballot: HTMLElement, chosen: HTMLButtonElement) {
  const seat = document.querySelector<HTMLElement>('.reign .today > i')!
  const [x, y] = offset(chosen, seat)
  chosen.classList.add('passed')
  return cards(ballot).map((card) => {
    if (card === chosen) {
      // Lift the chosen parchment, then file it at the open year on the calendar.
      return card.animate(
        [
          { transform: 'none', easing: 'ease-out' },
          { transform: 'translateY(-14px) scale(1.055)', offset: 0.3, easing: 'ease-in-out' },
          { transform: `translate(${x}px, ${y}px) scale(0.08)`, rotate: '0deg', translate: '0 0' },
        ],
        { duration: 550, fill: 'forwards' },
      )
    }
    const sign = card.offsetLeft < chosen.offsetLeft ? -1 : 1
    return card.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${sign * 22}%, 32%) rotate(${sign * 12}deg)`, opacity: 0 },
      ],
      { delay: 60, duration: 300, easing: 'ease-in', fill: 'forwards' },
    )
  })
}

function showChanges(before: State, after: State) {
  const changes: string[] = []
  document.querySelectorAll('.balances .account strong').forEach((total, i) => {
    // Only the settled totals include crises, expiring laws and the stock limits.
    const delta = after.stock[i]! - before.stock[i]!
    if (!delta) return
    const badge = document.createElement('i')
    badge.className = delta > 0 ? 'delta gain' : 'delta cost'
    badge.setAttribute('aria-hidden', 'true')
    badge.textContent = signed(delta)
    if (Math.abs(delta) >= 10) badge.classList.add('wide')
    badge.addEventListener('animationend', () => badge.remove())
    total.append(badge)
    changes.push(accounts[i] + ' ' + badge.textContent)
  })
  if (changes.length) document.getElementById('notice')!.append('. ' + changes.join(', '))
}

function deal(ballot: HTMLElement) {
  // Deal from one face-down stack. The individual CSS rotations still set the resting fan.
  return cards(ballot).map((card, i) => {
    const [x] = offset(card, ballot)
    const delay = 340 + i * 120
    const duration = 470
    const turn = 0.44
    // Switch faces edge-on. Native buttons flatten 3D children in WebKit.
    const back = document.createElement('i')
    back.className = 'card-back'
    card.append(back)
    back.animate([{ opacity: 1 }, { opacity: 1 }], { duration: delay + duration * turn })
    const stack = `perspective(850px) translate(${x}px, 16%) scale(0.57) rotate(${(i - 1) * 6}deg) rotateY(-180deg)`
    return card.animate(
      [
        { transform: stack, easing: 'ease-in' },
        {
          transform: `perspective(850px) translate(${x * 0.42}px, -4%) scale(0.8) rotate(0deg) rotateY(-90deg)`,
          offset: turn,
          easing: 'cubic-bezier(.16,.7,.3,1)',
        },
        {
          transform: 'perspective(850px) translateY(-2%) scale(1.015) rotate(0deg) rotateY(0deg)',
          offset: 0.86,
        },
        { transform: 'none' },
      ],
      { delay, duration, fill: 'backwards' },
    )
  })
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

// Cancellation (including leaving the screen) must never strand an inert ballot.
async function play(animations: Animation[]) {
  await Promise.allSettled(animations.map((animation) => animation.finished))
}

export async function changeYear(chosen: HTMLButtonElement, before: State, after: State, draw: () => void) {
  const old = chosen.closest<HTMLElement>('.ballot')!
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches && !!chosen.animate
  old.inert = true
  if (motion) await play(collect(old, chosen))

  // Undo or navigation may have replaced the page during collection.
  if (!old.isConnected) return
  draw()
  showChanges(before, after)
  if (after.status !== 'live') return

  const next = document.querySelector<HTMLElement>('.ballot')!
  next.inert = true
  next.dataset.year = 'Year ' + after.t
  next.classList.toggle('still', !motion)
  try {
    if (motion) await play(deal(next))
    else await pause(600)
  } finally {
    next.querySelectorAll('.card-back').forEach((back) => back.remove())
    next.classList.remove('still')
    delete next.dataset.year
    next.inert = false
  }
}
