import { useBudget } from '@/src/context/BudgetContext';
import { Card, CardContent } from '@/src/components/ui/card';
import { TrendingUp, Users, User, Wallet, AlertCircle, ChevronRight } from 'lucide-react';
import { useRouter } from 'expo-router';


export default function HomePage() {
const { 
    expenses, 
    currentUser, 
    sharedAccounts, 
    getAllCategories,
    getCategoryColor,
    getCategoryIcon,
    getBudgetUsage,
    monthlyIncome,
} = useBudget();

const router = useRouter();

// Calculate totals
const currentMonth = new Date().toISOString().slice(0, 7);
const currentMonthExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
const personalExpenses = currentMonthExpenses.filter(e => e.type === 'personal' && e.userId === currentUser.id);
const sharedExpenses = currentMonthExpenses.filter(e => e.type === 'shared');

const personalTotal = personalExpenses.reduce((sum, e) => sum + e.amount, 0);
const sharedTotal = sharedExpenses.reduce((sum, e) => sum + e.amount, 0);
const totalSpending = personalTotal + sharedTotal;

// Calculate remaining budget
const totalIncome = monthlyIncome?.amount || 0;
const remaining = totalIncome - totalSpending;
const remainingPercentage = totalIncome > 0 ? (remaining / totalIncome) * 100 : 0;

// Calculate category breakdown for all expenses
const allCategories = getAllCategories();
const categoryBreakdown = allCategories.map(category => {
    const categoryExpenses = expenses.filter(e => e.category === category);
    const total = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
    const budgetUsage = getBudgetUsage(category);
    return {
    category,
    total,
    count: categoryExpenses.length,
    budgetUsage,
    };
}).filter(c => c.total > 0);

// Recent expenses (last 4)
const recentExpenses = [...expenses].slice(0, 4);

return (
    <div className="space-y-4 pb-4">
    {/* Total Spending Card */}
    <Card className="border-2 border-border bg-gradient-to-br from-secondary to-background">
        <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Total Spending</h3>
            </div>
        </div>
        <p className="text-4xl font-bold mb-2">${totalSpending.toFixed(2)}</p>
        <p className="text-sm text-muted-foreground">
            This month • {currentMonthExpenses.length} transactions
        </p>
        {totalIncome > 0 && (
            <div className="mt-4">
            <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Budget usage</span>
                <span className="font-medium">
                {((totalSpending / totalIncome) * 100).toFixed(0)}%
                </span>
            </div>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                <div
                className="h-full bg-primary rounded-full transition-all"
                style={{
                    width: `${Math.min((totalSpending / totalIncome) * 100, 100)}%`,
                }}
                />
            </div>
            </div>
        )}
        </CardContent>
    </Card>

    {/* Income & Remaining */}
    {totalIncome > 0 && (
        <div className="grid grid-cols-2 gap-3">
        <Card className="border-2 border-primary/30 bg-primary/5">
            <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Monthly Income</p>
            <p className="text-2xl font-bold text-primary">
                ${totalIncome.toLocaleString()}
            </p>
            </CardContent>
        </Card>

        <Card className={`border-2 ${remaining >= 0 ? 'border-primary/30 bg-primary/5' : 'border-destructive/30 bg-destructive/5'}`}>
            <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Remaining</p>
            <p className={`text-2xl font-bold ${remaining >= 0 ? 'text-primary' : 'text-destructive'}`}>
                ${Math.abs(remaining).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
                {remainingPercentage.toFixed(0)}% left
            </p>
            </CardContent>
        </Card>
        </div>
    )}

    {/* Spending Breakdown */}
    <div className="grid grid-cols-2 gap-3">
        <Card className="border-2 border-border">
        <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Personal</p>
            </div>
            <p className="text-2xl font-bold">${personalTotal.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">
            {personalExpenses.length} transactions
            </p>
        </CardContent>
        </Card>

        <Card 
        className="border-2 border-primary/30 bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors active:scale-95"
        onClick={() => router.replace('/coop')}
        >
        <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-primary" />
            <p className="text-sm text-primary font-medium">Co-op</p>
            <ChevronRight className="h-4 w-4 text-primary ml-auto" />
            </div>
            <p className="text-2xl font-bold text-primary">${sharedTotal.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">
            {sharedExpenses.length} transactions
            </p>
        </CardContent>
        </Card>
    </div>

    {/* Category Breakdown */}
    <div>
        <h3 className="font-semibold mb-3 px-1">Spending by Category</h3>
        <div className="space-y-2">
        {categoryBreakdown.length > 0 ? (
            categoryBreakdown.map(({ category, total, count, budgetUsage }) => {
            const percentage = (total / totalSpending) * 100;
            const color = getCategoryColor(category);
            const icon = getCategoryIcon(category);
            
            return (
                <Card
                key={category}
                className="border-2"
                style={{ borderColor: budgetUsage.isWarning ? '#ef4444' : `${color}40` }}
                >
                <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">{icon}</span>
                        <div>
                        <p className="font-semibold flex items-center gap-2">
                            {category}
                            {budgetUsage.isWarning && (
                            <AlertCircle className="h-4 w-4 text-destructive" />
                            )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {count} transaction{count !== 1 ? 's' : ''}
                        </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="font-bold">${total.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                        {percentage.toFixed(0)}%
                        </p>
                    </div>
                    </div>
                    <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all"
                        style={{
                        width: `${percentage}%`,
                        backgroundColor: budgetUsage.isWarning ? '#ef4444' : color,
                        }}
                    />
                    </div>
                    {budgetUsage.limit > 0 && (
                    <div className="mt-2 flex justify-between text-xs">
                        <span className={budgetUsage.isWarning ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                        {budgetUsage.percentage.toFixed(0)}% of budget
                        </span>
                        <span className="text-muted-foreground">
                        ${(budgetUsage.limit - budgetUsage.spent).toFixed(2)} left
                        </span>
                    </div>
                    )}
                </CardContent>
                </Card>
            );
            })
        ) : (
            <Card className="border-2 border-dashed">
            <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No expenses yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                Tap the + button to add your first expense
                </p>
            </CardContent>
            </Card>
        )}
        </div>
    </div>

    {/* Recent Expenses */}
    {recentExpenses.length > 0 && (
        <div>
        <h3 className="font-semibold mb-3 px-1">Recent Activity</h3>
        <div className="space-y-2">
            {recentExpenses.map((expense) => {
            const account = expense.sharedAccountId 
                ? sharedAccounts.find(a => a.id === expense.sharedAccountId)
                : null;
            const color = getCategoryColor(expense.category);
            const icon = getCategoryIcon(expense.category);
            
            return (
                <Card
                key={expense.id}
                className="border-2"
                style={{ borderColor: `${color}40` }}
                >
                <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                    <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ backgroundColor: `${color}20` }}
                    >
                        {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{expense.description}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span>{expense.category}</span>
                        {account && (
                            <>
                            <span>•</span>
                            <span className="truncate">{account.name}</span>
                            </>
                        )}
                        </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <p className="font-bold">${expense.amount.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                        {new Date(expense.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                    </div>
                    </div>
                </CardContent>
                </Card>
            );
            })}
        </div>
        </div>
    )}
    </div>
);
}