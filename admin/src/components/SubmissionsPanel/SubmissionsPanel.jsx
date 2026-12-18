import { useCallback, useState } from 'react'
import { useFetched } from '../../hooks/useFetched'
import Pagination from '../Pagination/Pagination'
import Panel from '../Panel/Panel'
import PanelMessage from '../Panel/PanelMessage'
import SubmissionCard from './SubmissionCard'
import './SubmissionsPanel.css'

const PAGE_SIZE = 6

// Every community submission, newest first, one page at a time.
function SubmissionsPanel({ api }) {
  const [page, setPage] = useState(1)

  const loadPage = useCallback(
    (pageNumber, options) =>
      api.listSubmissions(
        { limit: PAGE_SIZE, offset: (pageNumber - 1) * PAGE_SIZE },
        options,
      ),
    [api],
  )
  const { data, error } = useFetched(loadPage, page)

  // Kept from the last loaded page so the count and pagination don't flicker
  // while the next page loads.
  const [total, setTotal] = useState(null)
  if (data && data.total !== total) setTotal(data.total)

  const totalPages = Math.max(1, Math.ceil((total ?? 0) / PAGE_SIZE))

  return (
    <Panel
      title="Submissions"
      meta={total === null ? '' : `${total} total`}
      className="submissions-panel"
    >
      <div className="submissions-panel-grid">
        {error && (
          <PanelMessage isError>Could not load submissions.</PanelMessage>
        )}
        {!data && !error && <PanelMessage>Loading submissions…</PanelMessage>}
        {data?.items.length === 0 && (
          <PanelMessage>No submissions yet.</PanelMessage>
        )}
        {data?.items.map((submission) => (
          <SubmissionCard key={submission.id} submission={submission} />
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={setPage}
        label="Submission pages"
      />
    </Panel>
  )
}

export default SubmissionsPanel
