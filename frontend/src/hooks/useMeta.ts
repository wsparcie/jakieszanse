import { useEffect } from 'react'

/**
 * Sets the document title and meta description for a page. This is a client-side SPA, so the
 * tags are updated after render; crawlers that execute JavaScript pick them up. For maximum SEO
 * the pages would be pre-rendered — until then this keeps titles/descriptions meaningful.
 */
export function useMeta(title: string, description?: string) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title

    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = meta?.getAttribute('content') ?? null
    if (description) {
      if (!meta) {
        meta = document.createElement('meta')
        meta.setAttribute('name', 'description')
        document.head.appendChild(meta)
      }
      meta.setAttribute('content', description)
    }

    return () => {
      document.title = previousTitle
      if (description && meta && previousDescription !== null) {
        meta.setAttribute('content', previousDescription)
      }
    }
  }, [title, description])
}
