import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SunIcon, PencilIcon } from 'lucide-react'

export type BuildingAction = 'solar-panels' | 'redraw-boundary'

interface BuildingActionSelectorProps {
  onSelect: (action: BuildingAction) => void
}

export function BuildingActionSelector({ onSelect }: BuildingActionSelectorProps) {
  return (
    <Card className="p-2">
      <h3 className="font-semibold text-lg mb-1">What would you like to do?</h3>
      
      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full justify-start gap-3 h-auto py-3"
          onClick={() => onSelect('solar-panels')}
        >
          <SunIcon className="size-5 text-amber-500" />
          <div className="text-left">
            <div className="font-medium">Visualize Solar Panels</div>
            <div className="text-xs text-muted-foreground">
              Add solar panels to the building roof
            </div>
          </div>
        </Button>

        <Button
          variant="outline"
          className="w-full justify-start gap-3 h-auto py-3"
          onClick={() => onSelect('redraw-boundary')}
        >
          <PencilIcon className="size-5 text-blue-500" />
          <div className="text-left">
            <div className="font-medium">Redraw Boundaries</div>
            <div className="text-xs text-muted-foreground">
              Draw a custom boundary for the building
            </div>
          </div>
        </Button>
      </div>
    </Card>
  )
}
