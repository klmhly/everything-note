'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Save } from 'lucide-react'

const MDEditor = dynamic(
  () => import('@uiw/react-md-editor'),
  { ssr: false }
)

interface Note {
  id: string
  title: string
  content: string
}

export default function NoteEditor({ id }: { id: string }) {
  const [note, setNote] = useState<Note | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState<string | undefined>('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const fetchNote = async () => {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching note:', error)
        router.push('/notes') // Redirect if not found
      } else {
        setNote(data)
        setTitle(data.title)
        setContent(data.content)
      }
      setLoading(false)
    }

    fetchNote()
  }, [id, supabase, router])

  const handleSave = async () => {
    if (!note) return
    setSaving(true)

    const { error } = await supabase
      .from('notes')
      .update({
        title,
        content,
        content_html: '', // If we wanted to store HTML, we'd render it here, but MD is enough usually or use a converter
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    setSaving(false)

    if (error) {
      console.error('Error saving note:', error)
      alert('Failed to save')
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading editor...</div>
  }

  if (!note) return null

  return (
    <div className="space-y-4 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/notes')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-lg font-semibold border-transparent hover:border-input focus:border-input px-2"
          placeholder="Note Title"
        />
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </div>
      
      <div className="flex-1 border rounded-md overflow-hidden" data-color-mode="light">
        <MDEditor
          value={content}
          onChange={setContent}
          height="100%"
          preview="live"
        />
      </div>
    </div>
  )
}
