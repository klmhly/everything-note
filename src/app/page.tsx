'use client'

import { useState } from 'react'
import IdeaInput from '@/components/ideas/IdeaInput'
import IdeaList from '@/components/ideas/IdeaList'

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleIdeaAdded = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <IdeaInput onIdeaAdded={handleIdeaAdded} />
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-muted-foreground mb-4 px-1">Timeline</h2>
        <IdeaList keyProp={refreshKey} />
      </div>
    </div>
  )
}
