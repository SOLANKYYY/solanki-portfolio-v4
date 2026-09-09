export function validateContact(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (values.subject.trim().length < 3) errors.subject = 'Please add a subject of at least 3 characters.'
  if (values.message.trim().length < 10) errors.message = 'Please write a message of at least 10 characters.'
  return errors
}

export async function submitContact(endpoint, values, { signal, request = fetch } = {}) {
  const body = new FormData()
  Object.entries(values).forEach(([name, value]) => body.append(name, value.trim()))
  // Formspree uses the named email and subject fields for reply-to and subject.
  const response = await request(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body,
    signal,
  })
  let result = {}
  try { result = await response.json() } catch { /* Some errors return no JSON. */ }
  if (!response.ok) {
    const error = new Error(
      response.status === 429
        ? 'Too many attempts. Please wait a little and try again.'
        : (Array.isArray(result.errors) && result.errors.map(item => item.message).filter(Boolean).join(' ')) || 'Your message could not be sent. Please try again or email me directly.',
    )
    error.fields = {}
    if (Array.isArray(result.errors)) result.errors.forEach(item => {
      if (item.field && item.message) error.fields[item.field] = item.message
    })
    throw error
  }
  return result
}
