'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import Image from 'next/image'
import { Card, CardContent, CardFooter } from '@/components/ui/card'

interface Artwork {
  id: string
  title: string
  image_url: string
  created_at: string
}

export default function ArtworkGrid({ keyProp }: { keyProp: number }) {
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchArtworks = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('artworks')
      .select('id, title, image_url, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching artworks:', error)
    } else {
      setArtworks(data || [])
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchArtworks()
  }, [fetchArtworks, keyProp])

  if (loading && artworks.length === 0) {
    return <div className="text-center py-10 text-muted-foreground">Loading gallery...</div>
  }

  if (artworks.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground col-span-full">
        No artworks yet. Upload one!
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {artworks.map((artwork) => (
        <Card key={artwork.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all group">
          <div className="relative aspect-square bg-muted">
            <Image
              src={artwork.image_url}
              alt={artwork.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
          </div>
          <CardFooter className="p-3">
            <p className="text-sm font-medium truncate w-full text-foreground">{artwork.title}</p>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
