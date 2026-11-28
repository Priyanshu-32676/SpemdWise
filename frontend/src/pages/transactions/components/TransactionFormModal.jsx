import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { transactionService } from '../../../services/transactionService';
import { TRANSACTION_CATEGORIES } from '../../../constants/theme';
import { ArrowUpRight, ArrowDownRight, AlertCircle } from 'lucide-react';

export const TransactionFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  transactionToEdit = null,
}) => {
  const isEditMode = Boolean(transactionToEdit);
  const today = new Date().toISOString().split('T')[0];

  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(today);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Synchronize state when editing a transaction
  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type || 'EXPENSE');
      setAmount(transactionToEdit.amount?.toString() || '');
      setCategory(transactionToEdit.category || 'FOOD');
      setDescription(transactionToEdit.description || '');
      setTransactionDate(transactionToEdit.transactionDate || today);
      setErrors({});
      setServerError('');
    } else {
      setType('EXPENSE');
      setAmount('');
      setCategory('FOOD');
      setDescription('');
      setTransactionDate(today);
      setErrors({});
      setServerError('');
    }
  }, [transactionToEdit, isOpen, today]);

  const availableCategories = TRANSACTION_CATEGORIES.filter(
    (c) => c.type === type || c.type === 'BOTH'
  );

  const handleTypeChange = (newType) => {
    setType(newType);
    const firstCat = TRANSACTION_CATEGORIES.find((c) => c.type === newType || c.type === 'BOTH');
    if (firstCat) setCategory(firstCat.value);
  };

  const validate = () => {
    const errs = {};
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      errs.amount = 'Please enter a valid amount greater than ₹0';
    }
    if (!description.trim()) {
      errs.description = 'Description is required';
    }
    if (!category) {
      errs.category = 'Please choose a category';
    }
    if (!transactionDate) {
      errs.transactionDate = 'Transaction date is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    const payload = {
      amount: parseFloat(amount),
      type,
      category,
      description: description.trim(),
      transactionDate,
    };

    try {
      if (isEditMode) {
        await transactionService.updateTransaction(transactionToEdit.id, payload);
        toast.success('Transaction updated successfully!');
      } else {
        await transactionService.createTransaction(payload);
        toast.success('Transaction logged successfully!');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setServerError(err.message || 'Operation failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Transaction' : 'Record New Transaction'}
      description={
        isEditMode
          ? 'Modify details of this existing financial record.'
          : 'Log an income stream or expenditure entry to track cash flow.'
      }
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            isLoading={isSubmitting}
          >
            {isEditMode ? 'Update Record' : 'Save Transaction'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-md flex items-start gap-2.5 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="font-medium">{serverError}</span>
          </div>
        )}

        {/* Type Toggle: Expense vs Income */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 tracking-tight">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => handleTypeChange('EXPENSE')}
              className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-all ${
                type === 'EXPENSE'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" />
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('INCOME')}
              className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-all ${
                type === 'INCOME'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
              Income
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <Input
          label="Amount (₹)"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            if (errors.amount) setErrors({ ...errors, amount: null });
          }}
          error={errors.amount}
          required
        />

        {/* Category Select */}
        <Select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={availableCategories.map((c) => ({ value: c.value, label: c.label }))}
          error={errors.category}
          required
        />

        {/* Description Input */}
        <Input
          label="Description"
          placeholder="e.g. Senior Software Engineer Salary or Groceries"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors({ ...errors, description: null });
          }}
          error={errors.description}
          required
        />

        {/* Date Picker */}
        <Input
          label="Transaction Date"
          type="date"
          value={transactionDate}
          onChange={(e) => setTransactionDate(e.target.value)}
          error={errors.transactionDate}
          required
        />
      </form>
    </Modal>
  );
};

export default TransactionFormModal;
