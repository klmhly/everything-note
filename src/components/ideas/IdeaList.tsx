'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Note {
  id: string
  content: string
  created_at: string
}

export default function IdeaList({ keyProp }: { keyProp: number }) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchNotes = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('quick_notes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching notes:', error)
    } else {
      setNotes(data || [])
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes, keyProp])

  if (loading && notes.length === 0) {
    return <div className="text-center py-10 text-muted-foreground">Loading ideas...</div>
  }

  if (notes.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        No ideas yet. Start writing above!
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {notes.map((note) => (
        <Card key={note.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="whitespace-pre-wrap text-foreground leading-relaxed mb-3">
              {note.content}
            </div>
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <div className="flex gap-2">
                 {/* Tags would go here */}
              </div>
              <time dateTime={note.created_at}>
                {new Date(note.created_at).toLocaleString()}
              </time>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
