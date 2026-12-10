// Today's date as YYYY-MM-DD in the user's local timezone.
// (toISOString() uses UTC, which gives yesterday's date before 6 AM in Bangladesh.)
export function todayLocal() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}
