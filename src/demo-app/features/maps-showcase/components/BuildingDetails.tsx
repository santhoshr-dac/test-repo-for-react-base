import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { BuildingFeature } from '@/shared/features/maps/types/Building'
import { Building2, MapPin, Hash, Ruler, Star, Database, X } from 'lucide-react'
import { getEnergyBandColorByLabel } from '@/shared/utils/energyBand'

interface BuildingDetailsProps {
  building: BuildingFeature
  onClose: () => void
}

export function BuildingDetails({ building, onClose }: BuildingDetailsProps) {
  const { properties } = building
  
  const ratingColor = properties.Rating ? getEnergyBandColorByLabel(properties.Rating, 'domestic') : null

  return (
    <Card className="border-primary/20 gap-1">
      <CardHeader className="pb-3 px-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Building Details

              {properties.Rating && ratingColor && (
                <Badge className={`text-xs text-white ${ratingColor}`}>
                  {properties.Rating}
                </Badge>
              )}
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-6 w-6 -mt-1 -mr-2"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardHeader>
      
      <Separator />
      
      <CardContent className="pt-4 space-y-3 px-3">
        {/* Address */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            Address
          </div>
          <p className="text-sm pl-5 leading-relaxed">
            {properties.Address || 'Unknown'}
          </p>
        </div>

        {/* Postcode */}
        {/* {properties.Postcode && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              Postcode
            </div>
            <p className="text-sm pl-5 font-mono">
              {properties.Postcode}
            </p>
          </div>
        )} */}

        <Separator className="my-2" />

        {/* UPRN */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Hash className="h-3.5 w-3.5" />
            UPRN
          </div>
          <p className="text-sm font-mono">
            {properties.UPRN || 'N/A'}
          </p>
        </div>

        {/* Height */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Ruler className="h-3.5 w-3.5" />
            Height
          </div>
          <p className="text-sm">
            {properties.Height ? `${properties.Height}m` : 'N/A'}
          </p>
        </div>

        {/* Rating */}
        {properties.Rating && ratingColor && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Star className="h-3.5 w-3.5" />
              Rating
            </div>
            <Badge className={`text-xs text-white ${ratingColor}`}>
              {properties.Rating}
            </Badge>
          </div>
        )}

        {/* Source */}
        {properties.Source && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Database className="h-3.5 w-3.5" />
              Source
            </div>
            <p className="text-xs text-muted-foreground">
              {properties.Source}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
