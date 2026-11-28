import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { Sparkles, AlertTriangle, CheckCircle2, Info, Lightbulb } from 'lucide-react';

export const SmartInsightsList = ({
  insights = [],
  savingsRate = 0,
}) => {
  const hasBackendInsights = Array.isArray(insights) && insights.length > 0;

  // Fallback intelligent heuristics if backend has no custom triggers for the month
  const fallbackInsights = [
    {
      type: savingsRate >= 20 ? 'SUCCESS' : savingsRate >= 0 ? 'INFO' : 'WARNING',
      title:
        savingsRate >= 20
          ? 'Healthy Capital Retention'
          : savingsRate >= 0
          ? 'Moderate Savings Rate'
          : 'Negative Cash Flow Alert',
      message:
        savingsRate >= 20
          ? `You are saving ${savingsRate.toFixed(1)}% of your monthly earnings, exceeding the recommended 20% benchmark for financial independence.`
          : savingsRate >= 0
          ? `Your current savings rate is ${savingsRate.toFixed(1)}%. Aiming for 20% by moderating non-essential categories will accelerate long-term goals.`
          : 'Your total expenses have exceeded your total income for this period. Review discretionary categories to bring cash flow back into surplus.',
    },
    {
      type: 'INFO',
      title: 'The 50/30/20 Allocation Rule',
      message:
        'Financial advisors recommend budgeting 50% for Needs (Housing, Food, Utilities), 30% for Wants (Entertainment, Shopping), and 20% for Savings & Debt repayment.',
    },
    {
      type: 'SUCCESS',
      title: 'Automated Threshold Notifications',
      message:
        'SpendWise actively computes live thresholds across all categories. When your spending crosses 80% or 100% of any budget limit, visual status badges alert you immediately.',
    },
  ];

  const displayedInsights = hasBackendInsights ? insights : fallbackInsights;

  const getStyle = (type) => {
    switch (type?.toUpperCase()) {
      case 'SUCCESS':
        return {
          cardBg: 'bg-emerald-50/70 border-emerald-200/80',
          titleColor: 'text-emerald-950',
          textColor: 'text-emerald-800',
          icon: CheckCircle2,
          iconColor: 'text-emerald-600',
        };
      case 'WARNING':
        return {
          cardBg: 'bg-amber-50/70 border-amber-200/80',
          titleColor: 'text-amber-950',
          textColor: 'text-amber-800',
          icon: AlertTriangle,
          iconColor: 'text-amber-600',
        };
      case 'INFO':
      default:
        return {
          cardBg: 'bg-blue-50/60 border-blue-200/80',
          titleColor: 'text-blue-950',
          textColor: 'text-blue-800',
          icon: Lightbulb,
          iconColor: 'text-blue-600',
        };
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          Smart Financial Insights & Advisory
        </CardTitle>
        <CardDescription>
          Automated rule-based recommendations derived from spending habits and cash flow telemetry.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayedInsights.map((insight, idx) => {
            const style = getStyle(insight.type);
            const Icon = style.icon;

            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border ${style.cardBg} transition-all space-y-2`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 shrink-0 ${style.iconColor}`} />
                  <h4 className={`text-xs font-bold tracking-tight ${style.titleColor}`}>
                    {insight.title}
                  </h4>
                </div>
                <p className={`text-xs leading-relaxed ${style.textColor}`}>
                  {insight.message}
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default SmartInsightsList;
