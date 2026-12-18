import './SubmissionCard.css'

// One community submission: who sent it, how to reach them, their message
// and the names of any files they attached.
function SubmissionCard({ submission }) {
  const { firstName, lastName, email, phone, message, files } = submission

  return (
    <article className="submission-card">
      <h2 className="submission-card-name">
        {firstName} {lastName}
      </h2>

      <div className="submission-card-row">
        <Field label="Email">
          <a className="submission-card-value" href={`mailto:${email}`}>
            {email}
          </a>
        </Field>
        {phone && (
          <Field label="Phone">
            <span className="submission-card-value">{phone}</span>
          </Field>
        )}
      </div>

      <Field label="Message">
        <p className="submission-card-value submission-card-message">
          {message}
        </p>
      </Field>

      {files.length > 0 && (
        <Field label="Files">
          <ul className="submission-card-files">
            {files.map((file) => (
              <li key={file.generatedFilename}>{file.originalFilename}</li>
            ))}
          </ul>
        </Field>
      )}
    </article>
  )
}

function Field({ label, children }) {
  return (
    <div className="submission-card-field">
      <span className="submission-card-label">{label}</span>
      {children}
    </div>
  )
}

export default SubmissionCard
