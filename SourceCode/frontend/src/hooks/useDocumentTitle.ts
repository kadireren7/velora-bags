import { useEffect } from 'react'

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | VELORA BAGS` : 'VELORA BAGS | Timeless Elegance, Everyday Style'
  }, [title])
}
