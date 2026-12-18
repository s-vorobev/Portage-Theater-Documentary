import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { GOOGLE_PRIVACY_URL, GOOGLE_TERMS_URL } from '../../config/links'
import { formatBytes } from '../../lib/format'
import { MAX_FILE_SIZE_BYTES, MAX_FILES, MAX_MESSAGE_WORDS } from './formRules'
import { useContactForm } from './useContactForm'
import './ContactForm.css'

// The "Contact Us" dialog. Rendered into <body> so page transforms and
// animations can't affect its fixed positioning. Its state survives closing,
// so a half-filled form is still there when reopened.
function ContactForm({ isOpen, onClose }) {
  const form = useContactForm()

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    document.body.classList.add('contact-form-open')
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.classList.remove('contact-form-open')
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div className="contact-form-overlay" onClick={onClose}>
      <div
        className="contact-form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-form-title"
        data-lenis-prevent
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="contact-form-close"
          onClick={onClose}
          aria-label="Close form"
        >
          ×
        </button>

        {form.status === 'sent' ? <SentMessage /> : <FormBody form={form} />}
      </div>
    </div>,
    document.body,
  )
}

function SentMessage() {
  return (
    <div className="contact-form-sent">
      <span className="contact-form-sent-check" aria-hidden="true">
        ✓
      </span>
      <h2 id="contact-form-title" className="contact-form-title">
        Thank you!
      </h2>
      <p>Your submission has been received.</p>
    </div>
  )
}

function FormBody({ form }) {
  const { fields, setField, files } = form

  const bindField = (name) => ({
    id: name,
    name,
    value: fields[name],
    onChange: (event) => setField(name, event.target.value),
  })

  const handleFileChange = (event) => {
    form.addFiles(Array.from(event.target.files))
    event.target.value = ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    form.submit()
  }

  return (
    <>
      <h2 id="contact-form-title" className="contact-form-title">
        Contact Us
      </h2>

      {form.formError && (
        <div className="contact-form-error" role="alert">
          {form.formError}
        </div>
      )}

      <form className="contact-form-fields" onSubmit={handleSubmit}>
        <div className="contact-form-row">
          <Field id="firstName" label="First name">
            <input
              type="text"
              maxLength={50}
              required
              {...bindField('firstName')}
            />
          </Field>
          <Field id="lastName" label="Last name">
            <input
              type="text"
              maxLength={50}
              required
              {...bindField('lastName')}
            />
          </Field>
        </div>

        <Field id="email" label="Email">
          <input
            type="email"
            maxLength={100}
            required
            {...bindField('email')}
          />
        </Field>

        <Field id="phone" label="Phone number" optional>
          <input type="tel" maxLength={20} {...bindField('phone')} />
        </Field>

        <Field
          id="message"
          label="Message"
          hint={`${form.wordCount} / ${MAX_MESSAGE_WORDS} words`}
        >
          <textarea rows={5} required {...bindField('message')} />
        </Field>

        <Field
          id="media"
          label="Photos / videos / audio / PDF"
          optional
          hint={`${files.length} / ${MAX_FILES} files · max ${formatBytes(MAX_FILE_SIZE_BYTES)} each`}
          error={form.fileError}
          after={
            files.length > 0 && (
              <FileList files={files} onRemove={form.removeFile} />
            )
          }
        >
          <input
            type="file"
            accept="image/*,video/*,audio/mpeg,application/pdf"
            multiple
            id="media"
            name="media"
            onChange={handleFileChange}
          />
        </Field>

        <RecaptchaDisclosure />

        <button
          type="submit"
          className="contact-form-submit"
          disabled={!form.isComplete || form.status === 'submitting'}
        >
          {form.status === 'submitting' ? 'Submitting…' : 'Submit'}
        </button>
      </form>
    </>
  )
}

// A labelled form control with optional hint, error and trailing content
// (like the attached file list) underneath it.
function Field({ id, label, optional, hint, error, after, children }) {
  return (
    <div className="contact-form-field">
      <label htmlFor={id}>
        {label}
        {optional && (
          <>
            {' '}
            <span className="contact-form-optional">(optional)</span>
          </>
        )}
      </label>
      {children}
      {hint && <span className="contact-form-hint">{hint}</span>}
      {error && <span className="contact-form-field-error">{error}</span>}
      {after}
    </div>
  )
}

function FileList({ files, onRemove }) {
  return (
    <ul className="contact-form-files">
      {files.map((file, index) => (
        <li key={`${file.name}-${index}`}>
          <span>{file.name}</span>
          <button
            type="button"
            className="contact-form-file-remove"
            onClick={() => onRemove(index)}
            aria-label={`Remove ${file.name}`}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}

// Google requires this text when the reCAPTCHA badge isn't always visible.
function RecaptchaDisclosure() {
  return (
    <p className="contact-form-disclosure">
      This site is protected by reCAPTCHA and the Google{' '}
      <a href={GOOGLE_PRIVACY_URL} target="_blank" rel="noopener noreferrer">
        Privacy Policy
      </a>{' '}
      and{' '}
      <a href={GOOGLE_TERMS_URL} target="_blank" rel="noopener noreferrer">
        Terms of Service
      </a>{' '}
      apply.
    </p>
  )
}

export default ContactForm
