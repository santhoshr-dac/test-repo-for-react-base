import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, X } from 'lucide-react'
import { useState, useEffect } from 'react'

interface PostcodeLookupProps {
  onSearch: (postcode: string) => void
  onClear?: () => void
  value?: string
  isLoading?: boolean
}

export function PostcodeLookup({ onSearch, onClear, value, isLoading }: PostcodeLookupProps) {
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
    <div className="space-y-3">
      <div>
        <label htmlFor="postcode" className="text-sm font-medium mb-2 block">
          Postcode Lookup
        </label>
        <div className="flex gap-2">
          <Input
            id="postcode"
            type="text"
            placeholder="Enter postcode"
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            disabled={isLoading}
            className="flex-1"
          />
          <Button onClick={handleSearch} size="icon" disabled={isLoading || !postcode.trim()}>
            <Search className="h-4 w-4" />
          </Button>
          {postcode && onClear && (
            <Button onClick={handleClear} size="icon" variant="outline" disabled={isLoading}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
