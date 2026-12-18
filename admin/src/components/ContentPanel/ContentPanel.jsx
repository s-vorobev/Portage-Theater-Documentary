import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import Panel from '../Panel/Panel'
import PanelMessage from '../Panel/PanelMessage'
import EditorToolbar from './EditorToolbar'
import { EDITOR_EXTENSIONS } from './editorOptions'
import './ContentPanel.css'

// The page content this panel edits: the text on the public site's info
// screen.
const CONTENT_SLUG = 'main_info'

// A rich-text editor for the site's info text. Save publishes it; Reset
// discards unsaved changes by reloading what's published.
function ContentPanel({ api }) {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [hasSaved, setHasSaved] = useState(false)
  const [error, setError] = useState('')
  // Bumped by Reset to load the content again.
  const [loadCount, setLoadCount] = useState(0)

  const editor = useEditor({
    extensions: EDITOR_EXTENSIONS,
    content: '',
    onUpdate: () => setIsDirty(true),
  })

  useEffect(() => {
    if (!editor) return
    const controller = new AbortController()

    api
      .getContent(CONTENT_SLUG, { signal: controller.signal })
      .then((content) => {
        // emitUpdate: false, so loading doesn't count as an edit.
        editor.commands.setContent(content?.body ?? '', { emitUpdate: false })
        setIsDirty(false)
        setHasSaved(false)
        setError('')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setError('Could not load content.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [editor, api, loadCount])

  async function save() {
    setIsSaving(true)
    setError('')

    try {
      await api.saveContent(CONTENT_SLUG, editor.getHTML())
      setIsDirty(false)
      setHasSaved(true)
    } catch (err) {
      console.error(err)
      setError('Could not save content.')
    } finally {
      setIsSaving(false)
    }
  }

  function reset() {
    setError('')
    setIsLoading(true)
    setLoadCount((count) => count + 1)
  }

  const isBusy = !editor || isLoading || isSaving

  return (
    <Panel title="Edit Content" meta={CONTENT_SLUG} className="content-panel">
      {error && <PanelMessage isError>{error}</PanelMessage>}

      <EditorToolbar editor={editor} />

      <EditorContent editor={editor} className="content-panel-editor" />

      <div className="content-panel-actions">
        <button
          type="button"
          className="content-panel-button content-panel-button-primary"
          onClick={save}
          disabled={isBusy || !isDirty}
        >
          {isSaving ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          className="content-panel-button"
          onClick={reset}
          disabled={isBusy}
        >
          Reset
        </button>
        {hasSaved && !isDirty && (
          <span className="content-panel-status">Saved.</span>
        )}
      </div>
    </Panel>
  )
}

export default ContentPanel
