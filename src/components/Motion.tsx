'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Gentle site-wide motion:
 * - sections, cards, photos and rows fade up as they scroll into view (staggered in rows)
 * - numbers in the stats band count up once
 * - the header gets a soft shadow once the page is scrolled
 * Turned off for visitors who ask their device for reduced motion.
 */
const TARGETS = [
  '.section-head',
  '.card',
  '.ledger-row',
  '.img',
  '.faq details',
  '.stats > div',
  '.callout',
  '.panel',
  '.prose > *',
  '.btn-row',
  '.cta-banner__inner > *',
].join(',')

export function Motion() {
  const pathname = usePathname()

  useEffect(() => {
    const header = document.querySelector('.site-header')
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    root.classList.add('motion')

    const firstSection = document.querySelector('main > section')
    const els = Array.from(document.querySelectorAll<HTMLElement>(`main :is(${TARGETS})`)).filter(
      (el) => !firstSection?.contains(el) && !el.parentElement?.closest('[data-reveal]'),
    )
    for (const el of els) {
      if (el.dataset.reveal !== undefined) continue
      const siblings = Array.from(el.parentElement?.children ?? []).filter((c) => (c as HTMLElement).matches?.(TARGETS))
      el.style.setProperty('--i', String(Math.min(Math.max(siblings.indexOf(el), 0), 5)))
      el.dataset.reveal = ''
    }

    const countUp = (el: HTMLElement) => {
      const text = el.textContent ?? ''
      const m = text.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/)
      if (!m || el.dataset.counted) return
      el.dataset.counted = '1'
      const target = parseFloat(m[2].replace(/,/g, ''))
      const decimals = (m[2].split('.')[1] ?? '').length
      const comma = m[2].includes(',')
      const start = performance.now()
      const dur = 1400
      const tick = (now: number) => {
        const p = Math.min((now - start) / dur, 1)
        const v = target * (1 - Math.pow(1 - p, 3))
        let s = v.toFixed(decimals)
        if (comma) s = Number(s).toLocaleString('en-MY', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        el.textContent = `${m[1]}${s}${m[3]}`
        if (p < 1) requestAnimationFrame(tick)
        else el.textContent = text
      }
      requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          el.classList.add('in')
          el.querySelectorAll<HTMLElement>('.stat-value').forEach(countUp)
          io.unobserve(el)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    document.querySelectorAll('main [data-reveal]:not(.in)').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [pathname])

  return null
}
