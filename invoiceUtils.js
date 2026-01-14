// Generate sample invoices for initial load
export function generateSampleInvoices() {
  const today = new Date()
  const invoices = []

  const customers = [
    'Acme Manufacturing Ltd',
    'Tech Solutions Inc',
    'Global Trading Co',
    'Digital Services Pvt Ltd',
    'Industrial Supplies Corp',
    'Retail Ventures LLC',
    'Construction Materials Ltd',
    'Food & Beverage Co',
    'Healthcare Services Inc',
    'Logistics Solutions Ltd'
  ]

  const paymentTerms = [7, 15, 30, 45, 60]

  for (let i = 0; i < 10; i++) {
    const invoiceDate = new Date(today)
    invoiceDate.setDate(invoiceDate.getDate() - Math.floor(Math.random() * 60))
    
    const terms = paymentTerms[Math.floor(Math.random() * paymentTerms.length)]
    const dueDate = new Date(invoiceDate)
    dueDate.setDate(dueDate.getDate() + terms)
    
    const amount = Math.floor(Math.random() * 100000) + 5000
    
    // Some invoices are paid
    let paymentDate = null
    if (Math.random() > 0.4) {
      const paidDate = new Date(dueDate)
      paidDate.setDate(paidDate.getDate() + Math.floor(Math.random() * 20) - 10) // -10 to +10 days
      paymentDate = paidDate.toISOString().split('T')[0]
    }

    invoices.push({
      id: `inv-${i + 1}`,
      invoiceNumber: `INV-${String(i + 1).padStart(3, '0')}`,
      customerName: customers[i],
      amount: amount,
      invoiceDate: invoiceDate.toISOString().split('T')[0],
      paymentTerms: terms,
      dueDate: dueDate.toISOString().split('T')[0],
      paymentDate: paymentDate
    })
  }

  return invoices
}

// Calculate invoice status based on payment date and due date
export function calculateInvoiceStatus(invoice) {
  if (invoice.paymentDate) {
    return 'paid'
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDate = new Date(invoice.dueDate)
  dueDate.setHours(0, 0, 0, 0)

  if (dueDate < today) {
    return 'overdue'
  }

  return 'pending'
}

// Calculate days information for display
export function calculateDaysInfo(invoice, status) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDate = new Date(invoice.dueDate)
  dueDate.setHours(0, 0, 0, 0)

  if (status === 'paid' && invoice.paymentDate) {
    const paymentDate = new Date(invoice.paymentDate)
    paymentDate.setHours(0, 0, 0, 0)
    const daysDiff = Math.floor((paymentDate - dueDate) / (1000 * 60 * 60 * 24))
    
    if (daysDiff < 0) {
      return { text: `Paid ${Math.abs(daysDiff)} days early`, type: 'early' }
    } else if (daysDiff > 0) {
      return { text: `Paid ${daysDiff} days late`, type: 'late' }
    } else {
      return { text: 'Paid on time', type: 'ontime' }
    }
  }

  if (status === 'overdue') {
    const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24))
    return { text: `Overdue by ${daysOverdue} days`, type: 'overdue', days: daysOverdue }
  }

  if (status === 'pending') {
    const daysUntilDue = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24))
    return { text: `Due in ${daysUntilDue} days`, type: 'pending', days: daysUntilDue }
  }

  return { text: '', type: '' }
}

