'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function IdeaInput({ onIdeaAdded }: { onIdeaAdded?: () => void }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const handleSubmit = async () => {
    if (!content.trim()) return

    setLoading(true)
    
    // Check user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }

    const { error } = await supabase
      .from('quick_notes')
      .insert({
        content: content,
        user_id: user.id
      })

    setLoading(false)

    if (error) {
      console.error('Error adding note:', error)
      alert('Failed to save note')
    } else {
      setContent('')
      if (onIdeaAdded) onIdeaAdded()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit()
    }
  }

  return (
    <div className="bg-card p-4 rounded-xl shadow-sm border mb-8">
      <Textarea
        placeholder="Record your idea... (Ctrl + Enter to send)"
        className="min-h-[100px] border-none focus-visible:ring-0 resize-none text-base bg-transparent p-0 placeholder:text-muted-foreground"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="flex justify-between items-center mt-4 border-t pt-3">
        <div className="text-xs text-muted-foreground">
           {/* Tag support can be added here */}
        </div>
        <Button 
          onClick={handleSubmit} 
          disabled={loading || !content.trim()}
          size="sm"
          className="rounded-full px-6"
        >
          {loading ? 'Sending...' : (
            <>
              Send <Send className="w-3 h-3 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
