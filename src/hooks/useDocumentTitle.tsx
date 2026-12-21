import { useEffect } from "react"

export function useDocumentTitle(title: string): void { // object type แบบ number
    useEffect(() => {
        document.title = title
    }, [title])
}