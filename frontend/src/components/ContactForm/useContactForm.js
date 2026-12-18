import { useState } from 'react'
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3'
import { createSubmission } from '../../lib/api'
import { countWords } from '../../lib/format'
import { limitWords, selectFiles } from './formRules'

const EMPTY_FIELDS = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  message: '',
}

const REQUIRED_FIELDS = ['firstName', 'lastName', 'email', 'message']

const RECAPTCHA_ACTION = 'submit_form'

const GENERIC_ERROR =
  'Something went wrong submitting your form. Please try again.'

// State and actions for the contact form. `status` moves from 'editing' to
// 'submitting' and then to 'sent', or back to 'editing' with a `formError`.
export function useContactForm() {
  const { executeRecaptcha } = useGoogleReCaptcha()
  const [fields, setFields] = useState(EMPTY_FIELDS)
  const [files, setFiles] = useState([])
  const [fileError, setFileError] = useState('')
  const [formError, setFormError] = useState('')
  const [status, setStatus] = useState('editing')

  const isComplete =
    REQUIRED_FIELDS.every((name) => fields[name].trim()) && !fileError

  function setField(name, value) {
    const nextValue = name === 'message' ? limitWords(value) : value
    setFields((current) => ({ ...current, [name]: nextValue }))
  }

  function addFiles(selected) {
    const result = selectFiles(files, selected)
    setFiles(result.files)
    setFileError(result.error)
  }

  function removeFile(index) {
    setFiles(files.filter((_, i) => i !== index))
    setFileError('')
  }

  async function submit() {
    setFormError('')

    if (!isComplete) {
      setFormError('Please fill in all required fields.')
      return
    }
    if (!executeRecaptcha) {
      setFormError('Something went wrong. Please refresh and try again.')
      return
    }

    setStatus('submitting')
    try {
      const recaptchaToken = await executeRecaptcha(RECAPTCHA_ACTION)
      await createSubmission(toFormData(fields, files), recaptchaToken)
      setStatus('sent')
    } catch (err) {
      console.error(err)
      setFormError(err.serverMessage ?? GENERIC_ERROR)
      setStatus('editing')
    }
  }

  return {
    fields,
    setField,
    wordCount: countWords(fields.message),
    files,
    addFiles,
    removeFile,
    fileError,
    formError,
    status,
    isComplete,
    submit,
  }
}

function toFormData(fields, files) {
  const formData = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value.trim())
  }
  files.forEach((file) => formData.append('media', file))
  return formData
}
