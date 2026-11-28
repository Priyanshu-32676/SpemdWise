import React from 'react';
import { Badge } from '../../../components/ui/Badge';
import { SkeletonTable } from '../../../components/ui/Skeleton';
import { EmptyState } from '../../../components/common/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import { 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Pencil, 
  Trash2, 
  Inbox,
  Plus
} from 'lucide-react';

export const TransactionTable = ({
  transactions,
  loading,
  sortBy,
  sortDirection,
  onSortChange,
  onEdit,
  onDelete,
  onAddNew,
}) => {
  if (loading) {
    return <SkeletonTable rows={8} cols={6} />;
  }

  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No transactions match your search"
        description="Try adjusting your keyword, changing the date range, or removing active category filters."
        actionText="Log New Transaction"
        onAction={onAddNew}
        actionIcon={Plus}
      />
    );
  }

  const renderSortIndicator = (columnField) => {
    if (sortBy !== columnField) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-300 ml-1 inline-block" />;
    }
    return sortDirection === 'ASC' ? (
      <ArrowUp className="w-3.5 h-3.5 text-emerald-600 ml-1 inline-block" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-emerald-600 ml-1 inline-block" />
    );
  };

  return (
    <div className="w-full overflow-x-auto bg-white border border-slate-200 rounded-card shadow-subtle">
      <table className="w-full text-left border-collapse text-sm">
        <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider select-none">
          <tr>
            <th className="px-5 py-3.5">Description</th>
            <th className="px-5 py-3.5">Category</th>
            <th
              className="px-5 py-3.5 cursor-pointer hover:text-slate-800 transition-colors"
              onClick={() => onSortChange('transactionDate')}
            >
              <span>Date</span>
              {renderSortIndicator('transactionDate')}
            </th>
            <th className="px-5 py-3.5">Type</th>
            <th
              className="px-5 py-3.5 text-right cursor-pointer hover:text-slate-800 transition-colors"
              onClick={() => onSortChange('amount')}
            >
              <span>Amount</span>
              {renderSortIndicator('amount')}
            </th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((tx) => {
            const isIncome = tx.type === 'INCOME';

            return (
              <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors group">
                <td className="px-5 py-3.5 font-medium text-slate-900">
                  <div className="truncate max-w-xs sm:max-w-md">{tx.description}</div>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <Badge variant="slate">{tx.category}</Badge>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                  {formatDate(tx.transactionDate)}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <Badge variant={isIncome ? 'emerald' : 'rose'}>
                    {tx.type}
                  </Badge>
                </td>
                <td
                  className={`px-5 py-3.5 text-right font-medium tabular-nums whitespace-nowrap ${
                    isIncome ? 'text-emerald-600' : 'text-slate-900'
                  }`}
                >
                  {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                      title="Edit transaction"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(tx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                      title="Delete transaction"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
