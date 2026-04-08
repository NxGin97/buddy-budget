import { useState } from 'react';
import { useBudget } from '@/src/context/BudgetContext';
import { Card, CardContent } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { 
Select,
SelectContent,
SelectItem,
SelectTrigger,
SelectValue,
} from '@/src/components/ui/select';
import { Trash2 } from 'lucide-react';

export default function ExpensesPage() {
const { 
    expenses, 
    currentUser, 
    sharedAccounts, 
    deleteExpense,
    getAllCategories,
    getCategoryColor,
    getCategoryIcon,
} = useBudget();
const [selectedCategory, setSelectedCategory] = useState<string>('all');
const [sortBy, setSortBy] = useState<string>('date-desc');

const allCategories = getAllCategories();

// Filter and sort expenses
const filterAndSortExpenses = (type: 'personal' | 'shared' | 'all') => {
    let filtered = expenses;

    // Filter by type
    if (type === 'personal') {
    filtered = expenses.filter(e => e.type === 'personal' && e.userId === currentUser.id);
    } else if (type === 'shared') {
    filtered = expenses.filter(e => e.type === 'shared');
    }

    // Filter by category
    if (selectedCategory !== 'all') {
    filtered = filtered.filter(e => e.category === selectedCategory);
    }

    // Sort
    const sorted = [...filtered];
    if (sortBy === 'date-desc') {
    sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortBy === 'date-asc') {
    sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortBy === 'amount-desc') {
    sorted.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === 'amount-asc') {
    sorted.sort((a, b) => a.amount - b.amount);
    }

    return sorted;
};

const personalExpenses = filterAndSortExpenses('personal');
const sharedExpenses = filterAndSortExpenses('shared');
const allExpenses = filterAndSortExpenses('all');

const personalTotal = personalExpenses.reduce((sum, e) => sum + e.amount, 0);
const sharedTotal = sharedExpenses.reduce((sum, e) => sum + e.amount, 0);
const allTotal = allExpenses.reduce((sum, e) => sum + e.amount, 0);

const renderExpenseList = (expenseList: typeof expenses, total: number) => (
    <div className="space-y-3">
    <Card className="border-2 border-primary/30 bg-primary/5">
        <CardContent className="p-4 flex items-center justify-between">
        <span className="font-semibold">Total</span>
        <span className="text-2xl font-bold text-primary">${total.toFixed(2)}</span>
        </CardContent>
    </Card>

    <div className="space-y-2">
        {expenseList.length > 0 ? (
        expenseList.map((expense) => {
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
                <div className="flex items-start gap-3">
                    <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ backgroundColor: `${color}20` }}
                    >
                    {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                    <p className="font-semibold">{expense.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span className="px-2 py-0.5 rounded-full" style={{
                        backgroundColor: `${color}20`,
                        color: color,
                        }}>
                        {expense.category}
                        </span>
                        {account && (
                        <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary truncate">
                            {account.name}
                        </span>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                        {new Date(expense.date).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                        })}
                    </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <p className="text-xl font-bold">${expense.amount.toFixed(2)}</p>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => await deleteExpense(expense.id)}
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                    </div>
                </div>
                </CardContent>
            </Card>
            );
        })
        ) : (
        <Card className="border-2 border-dashed">
            <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No expenses found</p>
            </CardContent>
        </Card>
        )}
    </div>
    </div>
);

return (
    <div className="space-y-4 pb-4">
    {/* Filters */}
    <div className="space-y-2">
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
        <SelectTrigger className="h-12">
            <SelectValue placeholder="Filter by category" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {allCategories.map(category => (
            <SelectItem key={category} value={category}>
                <span className="flex items-center gap-2">
                <span>{getCategoryIcon(category)}</span>
                {category}
                </span>
            </SelectItem>
            ))}
        </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={setSortBy}>
        <SelectTrigger className="h-12">
            <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="date-desc">Date (Newest First)</SelectItem>
            <SelectItem value="date-asc">Date (Oldest First)</SelectItem>
            <SelectItem value="amount-desc">Amount (Highest First)</SelectItem>
            <SelectItem value="amount-asc">Amount (Lowest First)</SelectItem>
        </SelectContent>
        </Select>
    </div>

    {/* Tabs */}
    <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12">
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="personal">Personal</TabsTrigger>
        <TabsTrigger value="shared">Co-op</TabsTrigger>
        </TabsList>

        <div className="mt-4">
        <TabsContent value="all" className="mt-0">
            {renderExpenseList(allExpenses, allTotal)}
        </TabsContent>

        <TabsContent value="personal" className="mt-0">
            {renderExpenseList(personalExpenses, personalTotal)}
        </TabsContent>

        <TabsContent value="shared" className="mt-0">
            {renderExpenseList(sharedExpenses, sharedTotal)}
        </TabsContent>
        </div>
    </Tabs>
    </div>
);
}