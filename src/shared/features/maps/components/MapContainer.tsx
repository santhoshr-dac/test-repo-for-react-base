import { ReactNode } from 'react'
import { MapToastContainer } from './MapToastContainer'

interface MapContainerProps {
    children: ReactNode
    className?: string
}

export function MapContainer({ children, className = 'relative h-[600px]' }: MapContainerProps) {
    return (
        <div className={className}>
            <MapToastContainer />
            {children}
        </div>
    )
}
