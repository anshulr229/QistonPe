import { memo, useState } from 'react'

function InvoiceCard({ invoice, onMarkAsPaid, formatCurrency, formatDate, isSelected = false, onSelect = null, darkMode = false }) {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])

  const handleMarkAsPaid = () => {
    onMarkAsPaid(invoice.id, paymentDate)
    setShowPaymentModal(false)
    setPaymentDate(new Date().toISOString().split('T')[0])
  }

  const getStatusBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-xs font-medium"
    switch (status) {
      case 'paid':
        return `${baseClasses} bg-green-100 text-green-800`
      case 'overdue':
        return `${baseClasses} bg-red-100 text-red-800`
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  const getDaysInfoStyle = (daysInfo) => {
    if (daysInfo.type === 'overdue') {
      return 'text-red-600 font-semibold'
    }
    if (daysInfo.type === 'late') {
      return 'text-red-500'
    }
    if (daysInfo.type === 'early') {
      return 'text-green-600'
    }
    if (daysInfo.type === 'ontime') {
      return 'text-green-600'
    }
    return 'text-gray-600'
  }

  const rowClass = darkMode 
    ? `hover:bg-gray-700 ${isSelected ? 'bg-gray-700' : ''}`
    : `hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`
  
  const textClass = darkMode ? 'text-gray-100' : 'text-gray-900'
  const textSecondaryClass = darkMode ? 'text-gray-300' : 'text-gray-600'

  return (
    <>
      <tr className={rowClass}>
        {onSelect && (
          <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
          </td>
        )}
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <div className={`text-sm font-medium ${textClass}`}>{invoice.invoiceNumber}</div>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <div className={`text-sm ${textClass}`}>{invoice.customerName}</div>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <div className={`text-sm ${textClass}`}>{formatDate(invoice.invoiceDate)}</div>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <div className={`text-sm ${textClass}`}>{formatDate(invoice.dueDate)}</div>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <div className={`text-sm font-medium ${textClass}`}>{formatCurrency(invoice.amount)}</div>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <span className={getStatusBadge(invoice.status)}>
            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
          </span>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
          <div className={`text-sm ${getDaysInfoStyle(invoice.daysInfo)}`}>
            {invoice.daysInfo.text}
          </div>
        </td>
        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
          {invoice.status !== 'paid' && (
            <button
              onClick={() => setShowPaymentModal(true)}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
            >
              Mark as Paid
            </button>
          )}
          {invoice.status === 'paid' && (
            <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>Paid</span>
          )}
        </td>
      </tr>

      {showPaymentModal && (
        <tr>
          <td colSpan={onSelect ? 9 : 8} className={`px-3 sm:px-6 py-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Payment Date:
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className={`ml-2 px-3 py-1 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    darkMode ? 'bg-gray-800 border-gray-600 text-white' : 'border-gray-300'
                  }`}
                />
              </label>
              <button
                onClick={handleMarkAsPaid}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Confirm Payment
              </button>
              <button
                onClick={() => {
                  setShowPaymentModal(false)
                  setPaymentDate(new Date().toISOString().split('T')[0])
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default memo(InvoiceCard)

