// Desktop browsers only open the native date picker from the tiny calendar
// icon. Open it on any click inside the field instead (mobile is unaffected).
export function openDatePicker(e) {
  try {
    e.currentTarget.showPicker?.()
  } catch {
    // showPicker can throw (e.g. inside a cross-origin iframe) — ignore.
  }
}
