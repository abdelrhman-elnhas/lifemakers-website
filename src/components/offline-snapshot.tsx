'use client'
import { useEffect } from 'react'
import { saveOffline, type OfflineKey } from '@/lib/offline-cache'

export default function OfflineSnapshot<T>({ name, items }: { name: OfflineKey; items: T[] }) {
    useEffect(() => {
        if (items?.length) saveOffline(name, items)
    }, [name, items])
    return null
}