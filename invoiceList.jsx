import { memo } from 'react'
import InvoiceCard from './InvoiceCard'

function InvoiceList({
  invoices,
  onMarkAsPaid,
  onSort,
  sortBy,
  sortOrder,
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  selectedInvoices = new Set(),
  onSelectInvoice,
  onSelectAll,
  darkMode = false
}) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕️'
    return sortOrder === 'asc' ? '↑' : '↓'
  }

  if (invoices.length === 0) {
    return (
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-12 text-center`}>
        <p className={darkMode ? 'text-gray-300' : 'text-gray-500'} style={{ fontSize: '1.125rem' }}>No invoices found</p>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-400'} style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Try adjusting your filters or search query</p>
      </div>
    )
  }

  const allSelected = invoices.length > 0 && invoices.every(inv => selectedInvoices.has(inv.id))
  const someSelected = invoices.some(inv => selectedInvoices.has(inv.id))

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow overflow-hidden`}>
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="inline-block min-w-full align-middle">
          <div className="overflow-hidden sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className={darkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                <tr>
                  {onSelectInvoice && (
                    <th className="px-3 sm:px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={input => {
                          if (input) input.indeterminate = someSelected && !allSelected
                        }}
                        onChange={(e) => onSelectAll(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                  )}
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Invoice Number
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Customer Name
                  </th>
                  <th
                    className={`px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-100'}`}
                    onClick={() => onSort('date')}
                  >
                    <div className="flex items-center gap-2">
                      Invoice Date
                      {getSortIcon('date')}
                    </div>
                  </th>
                  <th
                    className={`px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-100'}`}
                    onClick={() => onSort('dueDate')}
                  >
                    <div className="flex items-center gap-2">
                      Due Date
                      {getSortIcon('dueDate')}
                    </div>
                  </th>
                  <th
                    className={`px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer ${darkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-100'}`}
                    onClick={() => onSort('amount')}
                  >
                    <div className="flex items-center gap-2">
                      Amount
                      {getSortIcon('amount')}
                    </div>
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Days Info
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Action
                  </th>
            </tr>
          </thead>
          <tbody className={`${darkMode ? 'bg-gray-800 divide-gray-700' : 'bg-white divide-gray-200'}`}>
            {invoices.map((invoice) => (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                onMarkAsPaid={onMarkAsPaid}
                formatCurrency={formatCurrency}
                formatDate={formatDate}
                isSelected={selectedInvoices.has(invoice.id)}
                onSelect={onSelectInvoice ? (checked) => onSelectInvoice(invoice.id, checked) : null}
                darkMode={darkMode}
              />
            ))}
          </tbody>
        </table>
          </div>
        </div>
      </div>

      {totalPages > 1 && (
        <div className={`${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'} px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t`}>
          <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} text-center sm:text-left`}>
            Showing {(currentPage - 1) * 15 + 1} to {Math.min(currentPage * 15, totalItems)} of {totalItems} invoices
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                darkMode 
                  ? 'border-gray-600 text-gray-300 hover:bg-gray-600' 
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              Previous
            </button>
            <span className={`px-4 py-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'} flex items-center`}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
                darkMode 
                  ? 'border-gray-600 text-gray-300 hover:bg-gray-600' 
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default memo(InvoiceList)

