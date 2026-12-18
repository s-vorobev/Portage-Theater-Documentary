import ToolButton from '../ToolButton/ToolButton'
import { pageWindow } from './pageWindow'
import './Pagination.css'

// Previous/next buttons around a window of page numbers. Pages are 1-based.
// Renders nothing when everything fits on one page.
function Pagination({ page, totalPages, onChange, label }) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label={label}>
      <ToolButton
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        ‹
      </ToolButton>

      {pageWindow(page, totalPages).map((item) =>
        typeof item === 'number' ? (
          <ToolButton
            key={item}
            isActive={item === page}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onChange(item)}
          >
            {item}
          </ToolButton>
        ) : (
          <span key={item} className="pagination-ellipsis">
            …
          </span>
        ),
      )}

      <ToolButton
        aria-label="Next page"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        ›
      </ToolButton>
    </nav>
  )
}

export default Pagination
