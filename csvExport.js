// Export filtered invoices to CSV
export function exportToCSV(invoices) {
  if (invoices.length === 0) {
    alert('No invoices to export')
    return
  }

  // CSV Headers
  const headers = [
    'Invoice Number',
    'Customer Name',
    'Invoice Date',
    'Due Date',
    'Amount',
    'Status',
    'Payment Date',
    'Days Info'
  ]

  // Convert invoices to CSV rows
  const rows = invoices.map(invoice => [
    invoice.invoiceNumber,
    invoice.customerName,
    invoice.invoiceDate,
    invoice.dueDate,
    invoice.amount,
    invoice.status,
    invoice.paymentDate || '',
    invoice.daysInfo?.text || ''
  ])

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `invoices_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

