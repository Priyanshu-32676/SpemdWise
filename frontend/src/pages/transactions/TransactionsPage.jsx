import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorState } from '../../components/common/ErrorState';
import { Pagination } from '../../components/common/Pagination';
import { TransactionFilterBar } from './components/TransactionFilterBar';
import { TransactionTable } from './components/TransactionTable';
import { TransactionFormModal } from './components/TransactionFormModal';
import { transactionService } from '../../services/transactionService';
import { Plus, RotateCw } from 'lucide-react';

export const TransactionsPage = () => {
  // Filter and Sorting state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [sortBy, setSortBy] = useState('transactionDate');
  const [sortDirection, setSortDirection] = useState('DESC');

  // Data state
  const [transactionData, setTransactionData] = useState({
    content: [],
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    last: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input by 300ms to avoid unnecessary API requests while typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0); // Reset to first page on search change
    }, 300);

    return () => clearTimeout(handler);
  }, [search]);

  // Reset to first page when filters change
  const handleTypeChange = (newType) => {
    setType(newType);
    setPage(0);
  };

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setPage(0);
  };

  const handleStartDateChange = (date) => {
    setStartDate(date);
    setPage(0);
  };

  const handleEndDateChange = (date) => {
    setEndDate(date);
    setPage(0);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setType('');
    setCategory('');
    setStartDate('');
    setEndDate('');
    setPage(0);
    setSortBy('transactionDate');
    setSortDirection('DESC');
  };

  const handleSortChange = (column) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(column);
      setSortDirection('DESC');
    }
  };

  // Fetch paginated transactions from backend API
  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);

    const params = {
      page,
      size,
      sortBy,
      sortDirection,
    };

    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (type) params.type = type;
    if (category) params.category = category;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    try {
      const res = await transactionService.getTransactions(params);
      setTransactionData(res?.data || res || {
        content: [],
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0,
        last: true,
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch transactions from server.');
    } finally {
      setLoading(false);
    }
  }, [page, size, sortBy, sortDirection, debouncedSearch, type, category, startDate, endDate]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Handle Edit Action
  const handleOpenEdit = (tx) => {
    setEditingTransaction(tx);
    setIsFormOpen(true);
  };

  // Handle Create Action
  const handleOpenCreate = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
  };

  // Handle Delete Confirmation
  const handleOpenDelete = (tx) => {
    setDeletingTransaction(tx);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTransaction) return;

    setIsDeleting(true);
    try {
      await transactionService.deleteTransaction(deletingTransaction.id);
      toast.success('Transaction deleted successfully!');
      setIsDeleteOpen(false);
      setDeletingTransaction(null);
      fetchTransactions();
    } catch (err) {
      toast.error(err.message || 'Failed to delete transaction');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Transactions & Cash Flow"
        description="Search, filter, manage, and record all incoming revenues and expense outflows."
        badge={
          <Badge variant="emerald" dot>
            {transactionData.totalElements} Total Records
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCw}
              onClick={fetchTransactions}
              disabled={loading}
              title="Refresh transactions"
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleOpenCreate}
            >
              Add Transaction
            </Button>
          </div>
        }
      />

      {/* Error State Banner */}
      {error && (
        <ErrorState
          title="Could not load transactions"
          message={error}
          onRetry={fetchTransactions}
        />
      )}

      {/* Filter Bar */}
      <TransactionFilterBar
        search={search}
        setSearch={setSearch}
        type={type}
        setType={handleTypeChange}
        category={category}
        setCategory={handleCategoryChange}
        startDate={startDate}
        setStartDate={handleStartDateChange}
        endDate={endDate}
        setEndDate={handleEndDateChange}
        onReset={handleResetFilters}
      />

      {/* Data Table */}
      <div className="space-y-3">
        <TransactionTable
          transactions={transactionData.content}
          loading={loading}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSortChange={handleSortChange}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onAddNew={handleOpenCreate}
        />

        {/* Server-Side Pagination */}
        <Pagination
          page={transactionData.page || 0}
          totalPages={transactionData.totalPages || 0}
          totalElements={transactionData.totalElements || 0}
          size={transactionData.size || 10}
          onPageChange={(newPage) => setPage(newPage)}
          loading={loading}
        />
      </div>

      {/* Create / Edit Transaction Modal */}
      <TransactionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchTransactions}
        transactionToEdit={editingTransaction}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeletingTransaction(null);
        }}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Delete Transaction?"
        message={`Are you sure you want to delete "${deletingTransaction?.description}" for ${
          deletingTransaction ? `₹${deletingTransaction.amount}` : ''
        }? This action will permanently remove the record and update your budget usage.`}
        confirmText="Yes, Delete Record"
        variant="danger"
      />
    </div>
  );
};

export default TransactionsPage;
