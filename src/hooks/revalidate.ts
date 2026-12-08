import { revalidatePath } from 'next/cache'

/** Any CMS change refreshes the whole (small) site on its next request. */
const refresh = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Outside a Next.js request (seed script, migrations): nothing to refresh.
  }
}

export const revalidateAfterChange = <T>({ doc }: { doc: T }) => {
  refresh()
  return doc
}

export const revalidateAfterDelete = <T>({ doc }: { doc: T }) => {
  refresh()
  return doc
}
