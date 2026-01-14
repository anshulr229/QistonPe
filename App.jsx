import { useState, useEffect, useMemo, useCallback } from 'react'
import SummaryCards from './components/SummaryCards'
import InvoiceList from './components/InvoiceList'
import AddInvoiceModal from './components/AddInvoiceModal'
import StatusChart from './components/StatusChart'
import { generateSampleInvoices, calculateInvoiceStatus, calculateDaysInfo } from './utils/invoiceUtils'
import { exportToCSV } from './utils/csvExport'
import './App.css'

function App() {
  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem('invoices')
    if (saved) {
      return JSON.parse(saved)
    }
    return generateSampleInvoices()
  })

  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved ? JSON.parse(saved) : false
  })
  const [selectedInvoices, setSelectedInvoices] = useState(new Set())
  const [showChart, setShowChart] = useState(false)
  const itemsPerPage = 15

  // Save to localStorage whenever invoices change
  useEffect(() => {
    localStorage.setItem('invoices', JSON.stringify(invoices))
  }, [invoices])

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Process invoices: calculate status and days info
  const processedInvoices = useMemo(() => {
    return invoices.map(invoice => {
      const status = calculateInvoiceStatus(invoice)
      const daysInfo = calculateDaysInfo(invoice, status)
      return {
        ...invoice,
        status,
        daysInfo
      }
    })
  }, [invoices])

  // Filter invoices
  const filteredInvoices = useMemo(() => {
    let filtered = processedInvoices

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(inv => inv.status === filterStatus)
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(query) ||
        inv.customerName.toLowerCase().includes(query)
      )
    }

    return filtered
  }, [processedInvoices, filterStatus, searchQuery])

  // Sort invoices
  const sortedInvoices = useMemo(() => {
    const sorted = [...filteredInvoices]
    
    sorted.sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'amount':
          comparison = a.amount - b.amount
          break
        case 'date':
          comparison = new Date(a.invoiceDate) - new Date(b.invoiceDate)
          break
        case 'dueDate':
          comparison = new Date(a.dueDate) - new Date(b.dueDate)
          break
        default:
          comparison = 0
      }
      
      return sortOrder === 'asc' ? comparison : -comparison
    })
    
    return sorted
  }, [filteredInvoices, sortBy, sortOrder])

  // Pagination
  const paginatedInvoices = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return sortedInvoices.slice(startIndex, startIndex + itemsPerPage)
  }, [sortedInvoices, currentPage, itemsPerPage])

  const totalPages = Math.ceil(sortedInvoices.length / itemsPerPage)

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filterStatus, searchQuery, sortBy, sortOrder])

  const handleAddInvoice = useCallback((newInvoice) => {
    const invoiceNumber = `INV-${String(invoices.length + 1).padStart(3, '0')}`
    const invoiceDate = new Date(newInvoice.invoiceDate)
    const dueDate = new Date(invoiceDate)
    dueDate.setDate(dueDate.getDate() + newInvoice.paymentTerms)

    const invoice = {
      id: Date.now().toString(),
      invoiceNumber,
      customerName: newInvoice.customerName,
      amount: parseFloat(newInvoice.amount),
      invoiceDate: newInvoice.invoiceDate,
      paymentTerms: newInvoice.paymentTerms,
      dueDate: dueDate.toISOString().split('T')[0],
      paymentDate: null,
      status: 'pending'
    }

    setInvoices(prev => [...prev, invoice])
    setIsModalOpen(false)
  }, [invoices.length])

  const handleMarkAsPaid = useCallback((invoiceId, paymentDate) => {
    setInvoices(prev =>
      prev.map(inv =>
        inv.id === invoiceId
          ? { ...inv, paymentDate: paymentDate || new Date().toISOString().split('T')[0] }
          : inv
      )
    )
  }, [])

  const handleSort = useCallback((field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }, [sortBy])

  const handleBulkMarkAsPaid = useCallback(() => {
    if (selectedInvoices.size === 0) {
      alert('Please select at least one invoice')
      return
    }
    
    const paymentDate = new Date().toISOString().split('T')[0]
    setInvoices(prev =>
      prev.map(inv =>
        selectedInvoices.has(inv.id)
          ? { ...inv, paymentDate }
          : inv
      )
    )
    setSelectedInvoices(new Set())
  }, [selectedInvoices])

  const handleSelectInvoice = useCallback((invoiceId, checked) => {
    setSelectedInvoices(prev => {
      const newSet = new Set(prev)
      if (checked) {
        newSet.add(invoiceId)
      } else {
        newSet.delete(invoiceId)
      }
      return newSet
    })
  }, [])

  const handleSelectAll = useCallback((checked) => {
    if (checked) {
      setSelectedInvoices(new Set(paginatedInvoices.map(inv => inv.id)))
    } else {
      setSelectedInvoices(new Set())
    }
  }, [paginatedInvoices])

  const handleExportCSV = useCallback(() => {
    exportToCSV(sortedInvoices)
  }, [sortedInvoices])

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-200`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Invoice Management Dashboard</h1>
            <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Track your invoices, payments, and credit utilization</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'} transition-colors`}
            title="Toggle Dark Mode"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        <SummaryCards invoices={filteredInvoices} darkMode={darkMode} />

        {showChart && (
          <div className="mt-8">
            <StatusChart invoices={filteredInvoices} />
          </div>
        )}

        <div className="mt-8">
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  + Add New Invoice
                </button>
                {selectedInvoices.size > 0 && (
                  <button
                    onClick={handleBulkMarkAsPaid}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Mark {selectedInvoices.size} as Paid
                  </button>
                )}
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  📥 Export CSV
                </button>
                <button
                  onClick={() => setShowChart(!showChart)}
                  className={`px-4 py-2 rounded-lg transition-colors font-medium ${
                    showChart 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : darkMode 
                        ? 'bg-gray-700 text-white hover:bg-gray-600' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {showChart ? '📊 Hide Chart' : '📊 Show Chart'}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search by invoice number or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' : 'bg-white border-gray-300'
                  }`}
                />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300'
                  }`}
                >
                  <option value="all">All Status</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>
          </div>

          <InvoiceList
            invoices={paginatedInvoices}
            onMarkAsPaid={handleMarkAsPaid}
            onSort={handleSort}
            sortBy={sortBy}
            sortOrder={sortOrder}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={sortedInvoices.length}
            onPageChange={setCurrentPage}
            selectedInvoices={selectedInvoices}
            onSelectInvoice={handleSelectInvoice}
            onSelectAll={handleSelectAll}
            darkMode={darkMode}
          />
        </div>

        <AddInvoiceModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAdd={handleAddInvoice}
        />
      </div>
    </div>
  )
}

export default App

