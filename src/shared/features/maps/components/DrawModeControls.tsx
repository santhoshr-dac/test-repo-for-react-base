import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckIcon, XIcon } from 'lucide-react'

interface DrawModeControlsProps {
  onConfirm: () => void
  onCancel: () => void
}

export function DrawModeControls({ onConfirm, onCancel }: DrawModeControlsProps) {
  return (
    <Card className="p-2">
      <h3 className="font-semibold text-lg mb-2">Draw Building Boundary</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Click on the map to draw a polygon around the building area. Complete the shape by clicking on the first point.
      </p>
      
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="flex-1"
        >
          <XIcon className="size-4 mr-2" />
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={onConfirm}
          className="flex-1"
        >
          <CheckIcon className="size-4 mr-2" />
          Confirm
        </Button>
      </div>
    </Card>
  )
}
