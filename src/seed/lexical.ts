/* Minimal helpers to write Lexical rich text in the seed. */
type Node = Record<string, unknown>

const text = (t: string, bold = false): Node => ({ type: 'text', text: t, format: bold ? 1 : 0, detail: 0, mode: 'normal', style: '', version: 1 })
const block = (type: string, children: Node[], extra: Node = {}): Node => ({ type, children, direction: 'ltr', format: '', indent: 0, version: 1, ...extra })

export const p = (t: string) => block('paragraph', [text(t)], { textFormat: 0, textStyle: '' })
export const h2 = (t: string) => block('heading', [text(t)], { tag: 'h2' })
export const ul = (items: [string, string][]) =>
  block(
    'list',
    items.map(([b, rest], i) => block('listitem', [text(b, true), text(rest)], { value: i + 1 })),
    { listType: 'bullet', start: 1, tag: 'ul' },
  )

export const doc = (...children: Node[]) => ({ root: block('root', children) }) as never
