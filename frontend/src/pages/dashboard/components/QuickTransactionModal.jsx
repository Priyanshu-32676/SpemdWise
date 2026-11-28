import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { transactionService } from '../../../services/transactionService';
import { TRANSACTION_CATEGORIES } from '../../../constants/theme';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const QuickTransactionModal = ({ isOpen, onClose, onSuccess }) => {
  const today = new Date().toISOString().split('T')[0];

  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(today);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter categories matching active type or 'BOTH'
  const availableCategories = TRANSACTION_CATEGORIES.filter(
    (c) => c.type === type || c.type === 'BOTH'
  );

  const handleTypeChange = (newType) => {
    setType(newType);
    // Reset category to first available for this type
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
      errs.category = 'Please select a category';
    }
    if (!transactionDate) {
      errs.transactionDate = 'Transaction date is required';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await transactionService.createTransaction({
        amount: parseFloat(amount),
        type,
        category,
        description: description.trim(),
        transactionDate,
      });

      toast.success('Transaction logged successfully!');
      // Reset form
      setAmount('');
      setDescription('');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to record transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record New Transaction"
      description="Quickly log an income stream or expense entry to update your cash flow."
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
            Save Transaction
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
          placeholder="e.g. Weekly Organic Produce or Consulting Retainer"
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

export default QuickTransactionModal;
