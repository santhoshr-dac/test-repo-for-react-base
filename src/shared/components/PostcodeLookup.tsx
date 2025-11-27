import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Search, X, MapPinIcon } from 'lucide-react'
import { useState, useEffect } from 'react'

interface PostcodeLookupProps {
  onSearch: (postcode: string) => void
  onClear?: () => void
  value?: string
  isLoading?: boolean
  children?: React.ReactNode
}

export function PostcodeLookup({ onSearch, onClear, value, isLoading, children }: PostcodeLookupProps) {
  const [postcode, setPostcode] = useState(value || '')

  const handleSearch = () => {
    if (postcode.trim()) {
      onSearch(postcode.trim())
    }
  }

  const handleClear = () => {
    setPostcode('')
    onClear?.()
  }

  useEffect(() => {
    setPostcode(value || '')
  }, [value])

  return (
    <Card className="p-3 gap-2">
      <div className="flex items-center gap-2 mb-2">
        <MapPinIcon className="size-4 text-primary" />
        <h3 className="font-semibold">Find Location</h3>
      </div>
      
      <p className="text-xs text-muted-foreground mb-2">
        Enter a UK postcode to search for buildings
      </p>

      <div className="flex gap-2">
        <Input
          id="postcode"
          type="text"
          placeholder="e.g. SW1A 1AA"
          value={postcode}
          onChange={(e) => setPostcode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          disabled={isLoading}
          className="flex-1 font-mono h-9"
        />
        <Button 
          onClick={handleSearch} 
          size="icon" 
          disabled={isLoading || !postcode.trim()}
          className="h-9 w-9"
        >
          <Search className="h-4 w-4" />
        </Button>
        {postcode && onClear && (
          <Button onClick={handleClear} size="icon" variant="outline" disabled={isLoading} className="h-9 w-9">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      {children}
    </Card>
  )
}
