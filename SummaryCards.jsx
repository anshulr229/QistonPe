import { useMemo } from 'react'

function SummaryCards({ invoices, darkMode = false }) {
  const summary = useMemo(() => {
    const today = new Date()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()

    let totalOutstanding = 0
    let totalOverdue = 0
    let totalPaidThisMonth = 0
    const paidInvoices = []

    invoices.forEach(invoice => {
      if (invoice.status === 'pending' || invoice.status === 'overdue') {
        totalOutstanding += invoice.amount
      }

      if (invoice.status === 'overdue') {
        totalOverdue += invoice.amount
      }

      if (invoice.status === 'paid' && invoice.paymentDate) {
        const paymentDate = new Date(invoice.paymentDate)
        if (paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear) {
          totalPaidThisMonth += invoice.amount
        }

        // Calculate payment delay for average
        const dueDate = new Date(invoice.dueDate)
        const delay = Math.floor((paymentDate - dueDate) / (1000 * 60 * 60 * 24))
        paidInvoices.push(delay)
      }
    })

    const averagePaymentDelay = paidInvoices.length > 0
      ? Math.round(paidInvoices.reduce((sum, delay) => sum + delay, 0) / paidInvoices.length)
      : 0

    return {
      totalOutstanding,
      totalOverdue,
      totalPaidThisMonth,
      averagePaymentDelay
    }
  }, [invoices])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const cardClass = darkMode ? 'bg-gray-800' : 'bg-white'
  const textClass = darkMode ? 'text-gray-300' : 'text-gray-500'
  const titleClass = darkMode ? 'text-white' : 'text-gray-900'

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className={`${cardClass} rounded-lg shadow p-6 border-l-4 border-blue-500`}>
        <h3 className={`text-sm font-medium ${textClass} mb-2`}>Total Outstanding</h3>
        <p className={`text-2xl font-bold ${titleClass}`}>{formatCurrency(summary.totalOutstanding)}</p>
        <p className={`text-xs ${textClass} mt-1`}>Pending + Overdue invoices</p>
      </div>

      <div className={`${cardClass} rounded-lg shadow p-6 border-l-4 border-red-500`}>
        <h3 className={`text-sm font-medium ${textClass} mb-2`}>Total Overdue</h3>
        <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.totalOverdue)}</p>
        <p className={`text-xs ${textClass} mt-1`}>Past due date invoices</p>
      </div>

      <div className={`${cardClass} rounded-lg shadow p-6 border-l-4 border-green-500`}>
        <h3 className={`text-sm font-medium ${textClass} mb-2`}>Total Paid (This Month)</h3>
        <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalPaidThisMonth)}</p>
        <p className={`text-xs ${textClass} mt-1`}>Paid in current month</p>
      </div>

      <div className={`${cardClass} rounded-lg shadow p-6 border-l-4 border-purple-500`}>
        <h3 className={`text-sm font-medium ${textClass} mb-2`}>Average Payment Delay</h3>
        <p className={`text-2xl font-bold ${titleClass}`}>
          {summary.averagePaymentDelay > 0 ? '+' : ''}{summary.averagePaymentDelay} days
        </p>
        <p className={`text-xs ${textClass} mt-1`}>Based on paid invoices</p>
      </div>
    </div>
  )
}

export default SummaryCards

