import { X } from 'lucide-react'
import { useMapContext } from '../providers/MapProvider'
import { cn } from '@/lib/utils'

export function MapToastContainer() {
    const { toasts, removeToast } = useMapContext()

    if (toasts.length === 0) return null

    return (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-md px-4 pointer-events-none">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn(
                        "pointer-events-auto flex items-center justify-between p-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-top-2 fade-in duration-300",
                        toast.type === 'error' && "bg-destructive text-destructive-foreground",
                        toast.type === 'success' && "bg-green-600 text-white",
                        toast.type === 'warning' && "bg-yellow-500 text-white",
                        toast.type === 'info' && "bg-background text-foreground border"
                    )}
                >
                    <span>{toast.message}</span>
                    <button
                        onClick={() => removeToast(toast.id)}
                        className="ml-2 p-1 hover:bg-black/10 rounded-full transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            ))}
        </div>
    )
}
