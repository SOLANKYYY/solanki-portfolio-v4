import { useEffect, useId, useRef, useState } from 'react'
import { CheckCircle2, Loader2, Send, X } from 'lucide-react'
import { contact, profile } from '../data/portfolio'
import { submitContact, validateContact } from '../lib/contactForm'
import DialogFrame from './DialogFrame'
import './ContactModal.css'

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' }

export default function ContactModal({ open, onClose }) {
  const id = useId()
  const [values, setValues] = useState(EMPTY_FORM)
  const [status, setStatus] = useState('idle')
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const nameRef = useRef(null)
  const successRef = useRef(null)
  const controller = useRef(null)
  const busy = useRef(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; controller.current?.abort() }
  }, [])
  useEffect(() => {
    if (open && status === 'success') successRef.current?.focus({ preventScroll: true })
    if (open && status === 'idle') nameRef.current?.focus({ preventScroll: true })
  }, [open, status])

  function change(event) {
    const { name, value } = event.target
    setValues(previous => ({ ...previous, [name]: value }))
    setErrors(previous => ({ ...previous, [name]: undefined }))
  }

  async function send(event) {
    event.preventDefault()
    if (busy.current) return
    const validation = validateContact(values)
    setErrors(validation)
    setErrorMessage('')
    if (Object.keys(validation).length) {
      event.currentTarget.elements.namedItem(Object.keys(validation)[0])?.focus()
      return
    }
    busy.current = true
    setStatus('sending')
    controller.current = new AbortController()
    const timeout = window.setTimeout(() => controller.current?.abort(), 20000)
    try {
      await submitContact(contact.formEndpoint, values, { signal: controller.current.signal })
      if (mounted.current) { setStatus('success'); setValues(EMPTY_FORM) }
    } catch (error) {
      if (mounted.current) {
        setStatus('error')
        setErrors(error.fields || {})
        setErrorMessage(error.name === 'AbortError'
          ? 'The connection timed out. Please try again or email me directly.'
          : error instanceof TypeError ? 'Could not connect. Check your connection and try again.' : error.message)
      }
    } finally {
      window.clearTimeout(timeout)
      busy.current = false
    }
  }

  const field = (name, label, type = 'text', autoComplete) => (
    <div className="contact-field">
      <label htmlFor={id + '-' + name}>{label}</label>
      <input
        ref={name === 'name' ? nameRef : undefined}
        id={id + '-' + name}
        name={name}
        type={type}
        value={values[name]}
        onChange={change}
        required
        autoComplete={autoComplete}
        maxLength={name === 'email' ? 254 : 160}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? id + '-' + name + '-error' : undefined}
      />
      {errors[name] && <p className="contact-field-error" id={id + '-' + name + '-error'}>{errors[name]}</p>}
    </div>
  )

  return (
    <DialogFrame open={open} onClose={onClose} titleId={id + '-title'} descriptionId={id + '-description'} initialFocusRef={nameRef}>
      <button className="dialog-close" type="button" onClick={onClose} aria-label="Close contact form"><X aria-hidden="true" /> Close</button>
      <p className="section-kicker">LET’S CONNECT</p>
      <h2 id={id + '-title'}>Send a <em className="metallic-text">message.</em></h2>
      <p id={id + '-description'} className="dialog-description">{contact.tagline}</p>
      {status === 'success' ? (
        <div ref={successRef} tabIndex={-1} className="contact-success" role="status">
          <CheckCircle2 size={42} aria-hidden="true" />
          <h3>Message sent.</h3>
          <p>Thank you for reaching out. Your message has been submitted successfully.</p>
          <button type="button" className="primary-button" onClick={() => { setStatus('idle'); setErrors({}); setErrorMessage('') }}>Write another message</button>
        </div>
      ) : (
        <form className="contact-modal-form" action={contact.formEndpoint} method="POST" noValidate onSubmit={send} aria-busy={status === 'sending'}>
          <fieldset disabled={status === 'sending'}>
            <legend className="sr-only">Your contact details and message</legend>
            {field('name', 'Name', 'text', 'name')}
            {field('email', 'Email Address', 'email', 'email')}
            {field('subject', 'Subject')}
            <div className="contact-field">
              <label htmlFor={id + '-message'}>Message</label>
              <textarea id={id + '-message'} name="message" rows={5} value={values.message} onChange={change} required minLength={10} maxLength={5000} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? id + '-message-error' : undefined} />
              {errors.message && <p className="contact-field-error" id={id + '-message-error'}>{errors.message}</p>}
            </div>
          </fieldset>
          {errorMessage && <p className="contact-form-error" role="alert">{errorMessage}</p>}
          <button className="primary-button contact-submit" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? <><Loader2 className="contact-spinner" size={18} aria-hidden="true" /> Sending…</> : <><Send size={17} aria-hidden="true" /> Send Message</>}
          </button>
          <p className="contact-pending-note" role="status">{status === 'sending' ? 'Submitting your message…' : ''}</p>
        </form>
      )}
      <p className="contact-direct">Prefer your email app? <a href={'mailto:' + profile.email}>{profile.email}</a></p>
    </DialogFrame>
  )
}
