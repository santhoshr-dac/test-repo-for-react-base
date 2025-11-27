import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { XIcon, SunIcon, WandIcon, GridIcon, RotateCwIcon, MoveIcon } from 'lucide-react'
import { PanelLayoutMode, type PanelLayoutConfig } from '../constants/panelLayout'

export interface SolarPanelDropperState {
  mode: PanelLayoutMode
  autoPanelCount: number
  rows: number
  columns: number
  verticalGap: number
  horizontalGap: number
  rotation: number
}

interface SolarPanelDropperProps {
  maxPanels?: number
  onClose: () => void
  onApply: (config: PanelLayoutConfig) => void
  renderPreview?: (state: SolarPanelDropperState) => React.ReactNode
  panelDropperActive?: boolean
  onTogglePanelDropper?: () => void
}

export function SolarPanelDropper({ 
  maxPanels = 100,
  onClose,
  onApply,
  renderPreview,
  panelDropperActive = false,
  onTogglePanelDropper
}: SolarPanelDropperProps) {
  const [mode, setMode] = useState<PanelLayoutMode>(PanelLayoutMode.Auto)
  const [autoPanelCount, setAutoPanelCount] = useState(1)
  
  // Manual mode settings
  const [rows, setRows] = useState(2)
  const [columns, setColumns] = useState(2)
  const [verticalGap, setVerticalGap] = useState(0.1)
  const [horizontalGap, setHorizontalGap] = useState(0.1)
  const [rotation, setRotation] = useState(0)

  const handleApply = () => {
    if (mode === PanelLayoutMode.Auto) {
      onApply({
        mode: PanelLayoutMode.Auto,
        panelCount: autoPanelCount
      })
    } else {
      onApply({
        mode: PanelLayoutMode.Manual,
        rows,
        columns,
        verticalGap,
        horizontalGap,
        rotation
      })
    }
  }

  return (
    <Card className="p-4 gap-2">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <SunIcon className="size-5 text-amber-500" />
          <h3 className="font-semibold text-lg">Solar Panels</h3>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close"
        >
          <XIcon className="size-4" />
        </Button>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-4">
        <Button
          variant={mode === PanelLayoutMode.Auto ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode(PanelLayoutMode.Auto)}
          className="flex-1 gap-2"
          disabled={panelDropperActive}
        >
          <WandIcon className="size-4" />
          Auto
        </Button>
        <Button
          variant={mode === PanelLayoutMode.Manual ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode(PanelLayoutMode.Manual)}
          className="flex-1 gap-2"
          disabled={panelDropperActive}
        >
          <GridIcon className="size-4" />
          Manual
        </Button>
      </div>

      {/* Auto Mode */}
      {mode === PanelLayoutMode.Auto && (
        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="panel-count">Number of Panels</Label>
              <span className="text-sm font-medium bg-muted px-2 py-0.5 rounded">{autoPanelCount}</span>
            </div>
            <Slider
              id="panel-count"
              min={1}
              max={maxPanels}
              step={1}
              value={[autoPanelCount]}
              onValueChange={(value) => {
                const count = Array.isArray(value) ? value[0] : value
                setAutoPanelCount(count)
                onApply({
                  mode: PanelLayoutMode.Auto,
                  panelCount: count
                })
              }}
            />
            <p className="text-xs text-muted-foreground">
              Panels will be automatically arranged for optimal coverage
            </p>
          </div>
        </div>
      )}

      {/* Manual Mode */}
      {mode === PanelLayoutMode.Manual && (
        <div className={`space-y-4 ${panelDropperActive ? 'opacity-50 pointer-events-none' : ''}`}>
          {/* Grid Configuration */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <GridIcon className="size-4" />
              Grid Layout
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="rows" className="text-xs">Rows</Label>
                <Input
                  id="rows"
                  type="number"
                  min={1}
                  max={20}
                  value={rows}
                  onChange={(e) => setRows(Number(e.target.value))}
                  className="h-9"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="columns" className="text-xs">Columns</Label>
                <Input
                  id="columns"
                  type="number"
                  min={1}
                  max={20}
                  value={columns}
                  onChange={(e) => setColumns(Number(e.target.value))}
                  className="h-9"
                />
              </div>
            </div>
          </div>

          {/* Gap Configuration */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <MoveIcon className="size-4" />
              Spacing
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="vertical-gap" className="text-xs">Vertical Gap</Label>
                  <span className="text-xs text-muted-foreground">{verticalGap.toFixed(1)}m</span>
                </div>
                <Slider
                  id="vertical-gap"
                  min={0.1}
                  max={5}
                  step={0.1}
                  value={[verticalGap]}
                  onValueChange={(value) => setVerticalGap(Array.isArray(value) ? value[0] : value)}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="horizontal-gap" className="text-xs">Horizontal Gap</Label>
                  <span className="text-xs text-muted-foreground">{horizontalGap.toFixed(1)}m</span>
                </div>
                <Slider
                  id="horizontal-gap"
                  min={0.1}
                  max={5}
                  step={0.1}
                  value={[horizontalGap]}
                  onValueChange={(value) => setHorizontalGap(Array.isArray(value) ? value[0] : value)}
                />
              </div>
            </div>
          </div>

          {/* Rotation Configuration */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <RotateCwIcon className="size-4" />
              Rotation
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="rotation" className="text-xs">Angle</Label>
                <span className="text-xs text-muted-foreground">{rotation}°</span>
              </div>
              <Slider
                id="rotation"
                min={0}
                max={180}
                step={1}
                value={[rotation]}
                onValueChange={(value) => setRotation(Array.isArray(value) ? value[0] : value)}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="pt-3 border-t bg-muted/30 -mx-4 px-4 -mb-4 pb-4 rounded-b-lg">
            <p className="text-sm text-muted-foreground">
              Total panels: <span className="font-semibold text-foreground">{rows * columns}</span>
            </p>
          </div>
        </div>
      )}

      {/* Preview Slot */}
      {renderPreview && (
        <div className="mt-4 flex justify-center">
          {renderPreview({
            mode,
            autoPanelCount,
            rows,
            columns,
            verticalGap,
            horizontalGap,
            rotation
          })}
        </div>
      )}

      {/* Action Button - Manual mode only */}
      {mode === PanelLayoutMode.Manual && onTogglePanelDropper && (
        <Button 
          size="sm" 
          variant={panelDropperActive ? 'destructive' : 'default'}
          onClick={() => {
            if (!panelDropperActive) {
              handleApply()
            }
            onTogglePanelDropper()
          }} 
          className="w-full mt-4"
        >
          {panelDropperActive ? 'Exit Drop Mode' : 'Enter Drop Mode'}
        </Button>
      )}
    </Card>
  )
}
