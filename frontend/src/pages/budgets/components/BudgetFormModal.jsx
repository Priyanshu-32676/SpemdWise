import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Badge } from '../../../components/ui/Badge';
import { budgetService } from '../../../services/budgetService';
import { TRANSACTION_CATEGORIES } from '../../../constants/theme';
import { formatMonthYear } from '../../../utils/formatters';
import { AlertCircle } from 'lucide-react';

export const BudgetFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  month,
  year,
  budgetToEdit = null,
}) => {
  const isEditMode = Boolean(budgetToEdit);

  const [category, setCategory] = useState('FOOD');
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Expense categories for budgeting
  const expenseCategories = TRANSACTION_CATEGORIES.filter(
    (c) => c.type === 'EXPENSE' || c.type === 'BOTH'
  );

  useEffect(() => {
    if (budgetToEdit) {
      setCategory(budgetToEdit.category || 'FOOD');
      setMonthlyLimit(budgetToEdit.monthlyLimit?.toString() || '');
      setErrors({});
      setServerError('');
    } else {
      setCategory(expenseCategories[0]?.value || 'FOOD');
      setMonthlyLimit('');
      setErrors({});
      setServerError('');
    }
  }, [budgetToEdit, isOpen]);

  const validate = () => {
    const errs = {};
    const parsedLimit = parseFloat(monthlyLimit);
    if (!monthlyLimit || isNaN(parsedLimit) || parsedLimit <= 0) {
      errs.monthlyLimit = 'Please enter a valid monthly limit greater than ₹0';
    }
    if (!isEditMode && !category) {
      errs.category = 'Please choose a category';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    const limitNum = parseFloat(monthlyLimit);

    try {
      if (isEditMode) {
        await budgetService.updateBudget(budgetToEdit.id, limitNum);
        toast.success(`Budget for ${budgetToEdit.category} updated to ₹${limitNum}!`);
      } else {
        await budgetService.createBudget({
          category,
          monthlyLimit: limitNum,
          month,
          year,
        });
        toast.success(`Monthly budget for ${category} established!`);
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      // Graceful handling of HTTP 409 Conflict (Duplicate budget in same period)
      if (err.status === 409) {
        setServerError(
          `A budget for ${category} already exists for ${formatMonthYear(
            month,
            year
          )}. Please edit the existing budget limit instead.`
        );
      } else {
        setServerError(err.message || 'Failed to save budget. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Adjust Budget Limit' : 'Establish Monthly Budget'}
      description={`Set an upper spending threshold for ${formatMonthYear(month, year)}.`}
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
            {isEditMode ? 'Update Limit' : 'Establish Budget'}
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

        {/* Period Indicator */}
        <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-md border border-slate-200">
          <span className="text-slate-500 font-medium">Budget Period:</span>
          <span className="font-semibold text-slate-900">{formatMonthYear(month, year)}</span>
        </div>

        {/* Category: Select (Create mode) vs Read-only badge (Edit mode) */}
        {isEditMode ? (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 tracking-tight">
              Category
            </label>
            <div>
              <Badge variant="slate" className="text-sm px-3 py-1 font-semibold">
                {budgetToEdit.category}
              </Badge>
            </div>
          </div>
        ) : (
          <Select
            label="Spending Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={expenseCategories.map((c) => ({ value: c.value, label: c.label }))}
            error={errors.category}
            helperText="Select the expenditure category to constrain."
            required
          />
        )}

        {/* Monthly Limit Input */}
        <Input
          label="Monthly Spending Limit (₹)"
          type="number"
          step="1.00"
          placeholder="e.g. 15000"
          value={monthlyLimit}
          onChange={(e) => {
            setMonthlyLimit(e.target.value);
            if (errors.monthlyLimit) setErrors({ ...errors, monthlyLimit: null });
          }}
          error={errors.monthlyLimit}
          helperText="Automated alerts trigger when spending hits 80%."
          required
        />
      </form>
    </Modal>
  );
};

export default BudgetFormModal;
