'use client'

import { useState } from 'react'
import ArtworkUpload from '@/components/drawings/ArtworkUpload'
import ArtworkGrid from '@/components/drawings/ArtworkGrid'

export default function DrawingsPage() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUploadComplete = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">My Drawings</h1>
        <ArtworkUpload onUploadComplete={handleUploadComplete} />
      </div>
      <ArtworkGrid keyProp={refreshKey} />
    </div>
  )
}
