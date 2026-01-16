import NoteEditor from '@/components/notes/NoteEditor'

export default function NoteDetailPage({ params }: { params: { id: string } }) {
  return <NoteEditor id={params.id} />
}
