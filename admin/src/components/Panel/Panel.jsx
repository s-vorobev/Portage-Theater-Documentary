import { cx } from '../../lib/classNames'
import './Panel.css'

// One column of the dashboard: a titled header with a short `meta` note on
// the right, then the panel's content.
function Panel({ title, meta, className, children }) {
  return (
    <section className={cx('panel', className)}>
      <header className="panel-header">
        <h1 className="panel-title">{title}</h1>
        <span className="panel-meta">{meta}</span>
      </header>
      {children}
    </section>
  )
}

export default Panel
