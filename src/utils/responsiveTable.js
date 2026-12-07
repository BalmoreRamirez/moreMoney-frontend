export function applyResponsiveTableLabels(root) {
  const table = root?.matches?.('table') ? root : root?.querySelector?.('table')
  if (!table) return

  const headers = [...table.querySelectorAll('thead th')].map((header) => {
    const copy = header.cloneNode(true)
    copy.querySelectorAll('.material-symbols-outlined, .p-datatable-sort-icon, [aria-hidden="true"]')
      .forEach((icon) => icon.remove())
    return copy.textContent.replace(/\s+/g, ' ').trim()
  })

  table.querySelectorAll('tbody tr').forEach((row) => {
    [...row.children].forEach((cell, index) => {
      if (!cell.hasAttribute('colspan') && headers[index]) cell.dataset.label = headers[index]
    })
  })
}
