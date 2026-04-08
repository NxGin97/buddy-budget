import {
AlertCircle,
Check,
Copy,
DollarSign,
Edit2,
Fingerprint,
LogOut,
Percent,
PiggyBank,
Plus,
Share2,
Trash2,
TrendingUp,
Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/src/context/AuthContext";
import { useBudget } from "@/src/context/BudgetContext";
import { Button } from "@/src/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import {
Dialog,
DialogContent,
DialogDescription,
DialogFooter,
DialogHeader,
DialogTitle,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import {
Select,
SelectContent,
SelectItem,
SelectTrigger,
SelectValue,
} from "@/src/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

export default function ProfilePage() {
const {
    sharedAccounts,
    addSharedAccount,
    deleteSharedAccount,
    expenses,
    users,
    categoryBudgets,
    setCategoryBudget,
    deleteCategoryBudget,
    customCategories,
    addCustomCategory,
    deleteCustomCategory,
    monthlyIncome,
    setMonthlyIncome,
    sharedIncome,
    setSharedIncome,
    currentUser,
    getAllCategories,
    getCategoryColor,
    getCategoryIcon,
    getBudgetUsage,
    incomeEntries,
    addIncomeEntry,
    deleteIncomeEntry,
    getTotalIncome,
} = useBudget();
const {
    logout,
    username,
    enableBiometric,
    biometricEnabled,
    sendInvite,
} = useAuth();

const [dialogOpen, setDialogOpen] = useState(false);
const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
const [incomeDialogOpen, setIncomeDialogOpen] = useState(false);
const [sharedIncomeDialogOpen, setSharedIncomeDialogOpen] = useState(false);
const [addIncomeDialogOpen, setAddIncomeDialogOpen] = useState(false);

const [accountName, setAccountName] = useState("");
const [inviteUsername, setInviteUsername] = useState("");
const [inviteLink, setInviteLink] = useState("");
const [copied, setCopied] = useState(false);

const [budgetCategory, setBudgetCategory] = useState("");
const [budgetType, setBudgetType] = useState<"amount" | "percentage">(
    "amount",
);
const [budgetAmount, setBudgetAmount] = useState("");
const [budgetPercentage, setBudgetPercentage] = useState("");

const [categoryName, setCategoryName] = useState("");
const [categoryIcon, setCategoryIcon] = useState("📌");
const [categoryColor, setCategoryColor] = useState("#AED581");

const [income, setIncome] = useState(monthlyIncome?.amount.toString() || "");
const [sharedContribution, setSharedContribution] = useState(
    sharedIncome?.contributions[currentUser.id]?.toString() || "",
);

const [additionalIncomeAmount, setAdditionalIncomeAmount] = useState("");
const [additionalIncomeDescription, setAdditionalIncomeDescription] =
    useState("");
const [additionalIncomeDate, setAdditionalIncomeDate] = useState(
    new Date().toISOString().split("T")[0],
);

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName.trim()) return;

    const colors = [
    "#81C784",
    "#64B5F6",
    "#BA68C8",
    "#FFB74D",
    "#F06292",
    "#4DD0E1",
    ];
    await addSharedAccount({
    name: accountName,
    members: users.map((u) => u.id),
    color: colors[sharedAccounts.length % colors.length],
    createdBy: "user1",
    });

    toast.success("Shared account created!");
    setAccountName("");
    setDialogOpen(false);
};

const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
    const link = await sendInvite(inviteUsername);
    setInviteLink(link);
    toast.success("Invite link generated!");
    } catch (error: any) {
    toast.error(error.message || "Failed to send invite");
    }
};

const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
};

const handleEnableBiometric = () => {
    enableBiometric();
    toast.success("Biometric authentication enabled!");
};

const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
};

const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!budgetCategory) return;

    if (budgetType === "amount") {
    const amount = parseFloat(budgetAmount);
    if (isNaN(amount) || amount <= 0) {
        toast.error("Please enter a valid amount");
        return;
    }

    await setCategoryBudget({
        category: budgetCategory,
        limit: amount,
        type: "amount",
    });
    } else {
    const percentage = parseFloat(budgetPercentage);
    if (isNaN(percentage) || percentage <= 0 || percentage > 100) {
        toast.error("Please enter a valid percentage (1-100)");
        return;
    }

    if (!monthlyIncome) {
        toast.error("Please set your monthly income first");
        return;
    }

    const limit = (monthlyIncome.amount * percentage) / 100;
    await setCategoryBudget({
        category: budgetCategory,
        limit,
        type: "percentage",
        percentage,
    });
    }

    toast.success("Budget set successfully!");
    setBudgetDialogOpen(false);
    setBudgetCategory("");
    setBudgetAmount("");
    setBudgetPercentage("");
};

const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryName.trim()) return;

    await addCustomCategory({
    name: categoryName,
    icon: categoryIcon,
    color: categoryColor,
    userId: "user1",
    });

    toast.success("Category created!");
    setCategoryDialogOpen(false);
    setCategoryName("");
    setCategoryIcon("📌");
    setCategoryColor("#AED581");
};

const handleSetIncome = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(income);
    if (isNaN(amount) || amount <= 0) {
    toast.error("Please enter a valid income");
    return;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    await setMonthlyIncome(amount, currentMonth);
    toast.success("Monthly income updated!");
    setIncomeDialogOpen(false);
};

const handleSetSharedIncome = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(sharedContribution);
    if (isNaN(amount) || amount <= 0) {
    toast.error("Please enter a valid contribution");
    return;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    await setSharedIncome(currentUser.id, amount, currentMonth);
    toast.success("Shared income contribution updated!");
    setSharedIncomeDialogOpen(false);
};

const handleAddIncomeEntry = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(additionalIncomeAmount);
    if (isNaN(amount) || amount <= 0) {
    toast.error("Please enter a valid amount");
    return;
    }

    await addIncomeEntry({
    amount,
    description: additionalIncomeDescription,
    date: additionalIncomeDate,
    userId: currentUser.id,
    });

    toast.success("Income entry added!");
    setAddIncomeDialogOpen(false);
    setAdditionalIncomeAmount("");
    setAdditionalIncomeDescription("");
    setAdditionalIncomeDate(new Date().toISOString().split("T")[0]);
};

// Calculate monthly spending history (last 6 months)
const getMonthlyHistory = () => {
    const months = [];
    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {
    const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1,
    );
    const monthKey = date.toISOString().slice(0, 7);
    const monthExpenses = expenses.filter((e) => e.date.startsWith(monthKey));
    const personalExpenses = monthExpenses.filter(
        (e) => e.type === "personal" && e.userId === currentUser.id,
    );
    const sharedExpenses = monthExpenses.filter((e) => e.type === "shared");

    const personalTotal = personalExpenses.reduce(
        (sum, e) => sum + e.amount,
        0,
    );
    const sharedTotal = sharedExpenses.reduce((sum, e) => sum + e.amount, 0);
    const total = personalTotal + sharedTotal;

    // Get total income for the month (base + additional entries)
    const totalMonthIncome = getTotalIncome(monthKey);

    months.push({
        month: monthKey,
        monthName: date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        }),
        total,
        personalTotal,
        sharedTotal,
        personalSavings: totalMonthIncome - personalTotal,
        sharedSavings: sharedIncome
        ? (sharedIncome.contributions[currentUser.id] || 0) - sharedTotal
        : 0,
    });
    }

    return months;
};

const monthlyHistory = getMonthlyHistory();
const currentMonth = new Date().toISOString().slice(0, 7);
const currentMonthData = monthlyHistory.find((m) => m.month === currentMonth);

// Calculate total savings
const totalPersonalSavings = monthlyHistory.reduce(
    (sum, m) => sum + (m.personalSavings > 0 ? m.personalSavings : 0),
    0,
);
const totalSharedSavings = monthlyHistory.reduce(
    (sum, m) => sum + (m.sharedSavings > 0 ? m.sharedSavings : 0),
    0,
);

return (
    <div className="space-y-4 pb-4">
    <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-12">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="budget">Budget</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="shared">Shared</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="mt-4 space-y-4">
        <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="pt-6">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-2xl font-bold text-white">
                {username?.[0].toUpperCase() || "U"}
                </div>
                <div>
                <p className="text-lg font-semibold">@{username}</p>
                </div>
            </div>

            <div className="space-y-2">
                <Button
                    onClick={() => setInviteDialogOpen(true)}
                    variant="outline"
                    className="w-full h-12 justify-start gap-2"
                >
                    <Share2 className="h-4 w-4" />
                    Invite Someone to Share
                </Button>

                {!biometricEnabled && (
                <Button
                    onClick={handleEnableBiometric}
                    variant="outline"
                    className="w-full h-12 justify-start gap-2"
                >
                    <Fingerprint className="h-4 w-4" />
                    Enable Biometric Login
                </Button>
                )}

                <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full h-12 justify-start gap-2 text-destructive hover:text-destructive"
                >
                <LogOut className="h-4 w-4" />
                Log Out
                </Button>
            </div>
            </CardContent>
        </Card>

        {/* Savings Overview */}
        <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <PiggyBank className="h-5 w-5" />
                Total Savings
            </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <div>
                <p className="text-sm text-muted-foreground mb-1">
                Personal Savings
                </p>
                <p className="text-3xl font-bold text-primary">
                ${totalPersonalSavings.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                Last 6 months
                </p>
            </div>

            <div className="pt-3 border-t border-border">
                <p className="text-sm text-muted-foreground mb-1">
                Shared Savings
                </p>
                <p className="text-3xl font-bold text-primary">
                ${totalSharedSavings.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                Your contribution to co-op savings
                </p>
            </div>
            </CardContent>
        </Card>

        {/* Monthly Income Card */}
        <Card className="border-2">
            <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Monthly Income
                </span>
                <Button
                onClick={() => setIncomeDialogOpen(true)}
                size="sm"
                variant="ghost"
                >
                <Edit2 className="h-4 w-4" />
                </Button>
            </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <div>
                <p className="text-sm text-muted-foreground mb-1">
                Base Income
                </p>
                <div className="text-3xl font-bold text-primary">
                ${monthlyIncome?.amount.toLocaleString() || "0"}
                </div>
            </div>

            {(() => {
                const currentMonth = new Date().toISOString().slice(0, 7);
                const currentMonthEntries = incomeEntries.filter((e) =>
                e.date.startsWith(currentMonth),
                );
                const additionalAmount = currentMonthEntries.reduce(
                (sum, e) => sum + e.amount,
                0,
                );
                const totalIncome = getTotalIncome(currentMonth);

                return additionalAmount > 0 ? (
                <div className="pt-3 border-t border-border">
                    <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">
                        Additional Income
                    </span>
                    <span className="font-medium text-primary">
                        +${additionalAmount.toLocaleString()}
                    </span>
                    </div>
                    <div className="flex justify-between items-center">
                    <span className="font-medium">Total This Month</span>
                    <span className="text-2xl font-bold text-primary">
                        ${totalIncome.toLocaleString()}
                    </span>
                    </div>
                </div>
                ) : null;
            })()}

            <Button
                onClick={() => setAddIncomeDialogOpen(true)}
                variant="outline"
                className="w-full h-10"
            >
                <Plus className="h-4 w-4 mr-2" />
                Add Income Entry
            </Button>

            {(() => {
                const currentMonth = new Date().toISOString().slice(0, 7);
                const currentMonthEntries = incomeEntries.filter((e) =>
                e.date.startsWith(currentMonth),
                );

                return currentMonthEntries.length > 0 ? (
                <div className="space-y-2 pt-2">
                    {currentMonthEntries.map((entry) => (
                    <div
                        key={entry.id}
                        className="flex items-center justify-between p-2 bg-secondary rounded-lg"
                    >
                        <div className="flex-1">
                        <p className="text-sm font-medium">
                            {entry.description || "Income"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {new Date(entry.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            })}
                        </p>
                        </div>
                        <div className="flex items-center gap-2">
                        <span className="font-bold text-primary">
                            +${entry.amount.toFixed(2)}
                        </span>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={async () => {
                            await deleteIncomeEntry(entry.id);
                            toast.success("Income entry deleted");
                            }}
                            className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                        </div>
                    </div>
                    ))}
                </div>
                ) : null;
            })()}

            {currentMonthData && (
                <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                    This Month (Personal)
                    </span>
                </div>
                <div className="mt-2 space-y-1">
                    <div className="flex justify-between">
                    <span className="text-sm">Spent</span>
                    <span className="font-medium">
                        ${currentMonthData.personalTotal.toFixed(2)}
                    </span>
                    </div>
                    <div className="flex justify-between">
                    <span className="text-sm">Saved</span>
                    <span
                        className={`font-medium ${currentMonthData.personalSavings >= 0 ? "text-primary" : "text-destructive"}`}
                    >
                        ${Math.abs(currentMonthData.personalSavings).toFixed(2)}
                    </span>
                    </div>
                </div>
                </div>
            )}
            </CardContent>
        </Card>

        {/* Shared Income Card */}
        <Card className="border-2">
            <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Shared Income
                </span>
                <Button
                onClick={() => setSharedIncomeDialogOpen(true)}
                size="sm"
                variant="ghost"
                >
                <Edit2 className="h-4 w-4" />
                </Button>
            </CardTitle>
            </CardHeader>
            <CardContent>
            <div className="space-y-3">
                <div>
                <p className="text-sm text-muted-foreground mb-1">
                    Your Contribution
                </p>
                <div className="text-3xl font-bold text-primary">
                    $
                    {sharedIncome?.contributions[
                    currentUser.id
                    ]?.toLocaleString() || "0"}
                </div>
                </div>

                <div className="pt-3 border-t border-border">
                <p className="text-sm text-muted-foreground mb-1">
                    Total Shared Income
                </p>
                <div className="text-2xl font-bold">
                    ${sharedIncome?.totalAmount.toLocaleString() || "0"}
                </div>
                </div>

                {currentMonthData && (
                <div className="pt-3 border-t border-border">
                    <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">
                        This Month (Shared)
                    </span>
                    </div>
                    <div className="space-y-1">
                    <div className="flex justify-between">
                        <span className="text-sm">Spent</span>
                        <span className="font-medium">
                        ${currentMonthData.sharedTotal.toFixed(2)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm">Saved</span>
                        <span
                        className={`font-medium ${currentMonthData.sharedSavings >= 0 ? "text-primary" : "text-destructive"}`}
                        >
                        ${Math.abs(currentMonthData.sharedSavings).toFixed(2)}
                        </span>
                    </div>
                    </div>
                </div>
                )}
            </div>
            </CardContent>
        </Card>
        </TabsContent>

        {/* Budget Tab */}
        <TabsContent value="budget" className="mt-4 space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="font-semibold">Category Budgets</h3>
            <Button
            onClick={() => setBudgetDialogOpen(true)}
            size="sm"
            className="h-9 bg-primary hover:bg-primary/90"
            >
            <Plus className="h-4 w-4 mr-1" />
            Set Budget
            </Button>
        </div>

        <div className="space-y-2">
            {categoryBudgets.map((budget) => {
            const usage = getBudgetUsage(budget.category);
            const icon = getCategoryIcon(budget.category);
            const color = getCategoryColor(budget.category);

            return (
                <Card
                key={budget.id}
                className="border-2"
                style={{
                    borderColor: usage.isWarning ? "#ef4444" : `${color}40`,
                }}
                >
                <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">{icon}</span>
                        <div>
                        <p className="font-semibold flex items-center gap-2">
                            {budget.category}
                            {usage.isWarning && (
                            <AlertCircle className="h-4 w-4 text-destructive" />
                            )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {budget.type === "percentage"
                            ? `${budget.percentage}% of income`
                            : "Fixed amount"}
                        </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="text-right">
                        <p className="font-bold">${usage.spent.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                            of ${usage.limit.toFixed(2)}
                        </p>
                        </div>
                        <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => {
                            await deleteCategoryBudget(budget.id);
                            toast.success("Budget removed");
                        }}
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                        >
                        <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                    </div>

                    <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                        <span
                        className={
                            usage.isWarning
                            ? "text-destructive font-medium"
                            : "text-muted-foreground"
                        }
                        >
                        {usage.percentage.toFixed(1)}% used
                        </span>
                        <span className="text-muted-foreground">
                        ${(usage.limit - usage.spent).toFixed(2)} left
                        </span>
                    </div>
                    <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                        className="h-full rounded-full transition-all"
                        style={{
                            width: `${Math.min(usage.percentage, 100)}%`,
                            backgroundColor: usage.isWarning
                            ? "#ef4444"
                            : color,
                        }}
                        />
                    </div>
                    </div>
                </CardContent>
                </Card>
            );
            })}

            {categoryBudgets.length === 0 && (
            <Card className="border-2 border-dashed">
                <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No budgets set</p>
                <p className="text-sm text-muted-foreground mt-1">
                    Tap "Set Budget" to create one
                </p>
                </CardContent>
            </Card>
            )}
        </div>

        {/* Custom Categories */}
        <div className="pt-4">
            <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Custom Categories</h3>
            <Button
                onClick={() => setCategoryDialogOpen(true)}
                size="sm"
                variant="outline"
                className="h-9"
            >
                <Plus className="h-4 w-4 mr-1" />
                Add
            </Button>
            </div>

            <div className="space-y-2">
            {customCategories.map((category) => (
                <Card key={category.id} className="border-2">
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                    <span className="text-2xl">{category.icon}</span>
                    <span className="font-medium">{category.name}</span>
                    <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: category.color }}
                    />
                    </div>
                    <Button
                    variant="ghost"
                    size="icon"
                    onClick={async () => {
                        await deleteCustomCategory(category.id);
                        toast.success("Category deleted");
                    }}
                    className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                    >
                    <Trash2 className="h-4 w-4" />
                    </Button>
                </CardContent>
                </Card>
            ))}
            </div>
        </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-4 space-y-4">
        <Card className="border-2">
            <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Spending History
            </CardTitle>
            </CardHeader>
            <CardContent>
            <div className="space-y-3">
                {monthlyHistory.map((month, index) => {
                const prevMonth =
                    index > 0 ? monthlyHistory[index - 1] : null;
                const change = prevMonth
                    ? ((month.total - prevMonth.total) / prevMonth.total) * 100
                    : 0;

                return (
                    <div
                    key={month.month}
                    className="border-b border-border last:border-0 pb-3 last:pb-0"
                    >
                    <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{month.monthName}</span>
                        <div className="text-right">
                        <p className="font-bold">${month.total.toFixed(2)}</p>
                        {prevMonth && (
                            <p
                            className={`text-xs ${change > 0 ? "text-destructive" : "text-primary"}`}
                            >
                            {change > 0 ? "+" : ""}
                            {change.toFixed(1)}% vs last month
                            </p>
                        )}
                        </div>
                    </div>
                    {monthlyIncome && (
                        <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Saved</span>
                        <span
                            className={
                            month.personalSavings >= 0
                                ? "text-primary font-medium"
                                : "text-destructive font-medium"
                            }
                        >
                            ${Math.abs(month.personalSavings).toFixed(2)}
                            {month.personalSavings < 0 && " over budget"}
                        </span>
                        </div>
                    )}
                    </div>
                );
                })}
            </div>
            </CardContent>
        </Card>
        </TabsContent>

        {/* Shared Accounts Tab */}
        <TabsContent value="shared" className="mt-4 space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="font-semibold">Shared Accounts</h3>
            <Button
            onClick={() => setDialogOpen(true)}
            size="sm"
            className="h-9 bg-primary hover:bg-primary/90"
            >
            <Plus className="h-4 w-4 mr-1" />
            New
            </Button>
        </div>

        <div className="space-y-3">
            {sharedAccounts.map((account) => {
            const accountExpenses = expenses.filter(
                (e) => e.sharedAccountId === account.id,
            );
            const accountTotal = accountExpenses.reduce(
                (sum, e) => sum + e.amount,
                0,
            );

            return (
                <Card key={account.id} className="border-2 border-border">
                <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: account.color }}
                        />
                        <h4 className="font-semibold">{account.name}</h4>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => {
                        await deleteSharedAccount(account.id);
                        toast.success("Account deleted");
                        }}
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive -mt-1 -mr-1"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                    </div>

                    <div className="text-3xl font-bold text-primary mb-1">
                    ${accountTotal.toFixed(2)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                    {accountExpenses.length} transactions
                    </p>

                    <div className="pt-3 border-t border-border">
                    <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Members:</span>
                        <span className="font-medium">
                        {users
                            .filter((u) => account.members.includes(u.id))
                            .map((u) => u.name)
                            .join(", ")}
                        </span>
                    </div>
                    </div>
                </CardContent>
                </Card>
            );
            })}
        </div>
        </TabsContent>
    </Tabs>

    {/* Dialogs */}
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
        <form onSubmit={handleSubmit}>
            <DialogHeader>
            <DialogTitle>Create Shared Account</DialogTitle>
            <DialogDescription>
                Track shared expenses with others
            </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="account-name">Account Name</Label>
                <Input
                id="account-name"
                placeholder="e.g., Household, Vacation"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                required
                className="h-12"
                />
            </div>
            </div>

            <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
            >
                Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
                Create
            </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>

    <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent>
        <DialogHeader>
            <DialogTitle>Invite Someone</DialogTitle>
            <DialogDescription>
            Share your budget with another user
            </DialogDescription>
        </DialogHeader>

        {!inviteLink ? (
            <form onSubmit={handleSendInvite}>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                <Label htmlFor="invite-username">Their Username</Label>
                <Input
                    id="invite-username"
                    placeholder="@username"
                    value={inviteUsername}
                    onChange={(e) =>
                    setInviteUsername(e.target.value.replace("@", ""))
                    }
                    required
                    className="h-12"
                />
                </div>
            </div>

            <DialogFooter>
                <Button
                type="button"
                variant="outline"
                onClick={() => setInviteDialogOpen(false)}
                >
                Cancel
                </Button>
                <Button
                type="submit"
                className="bg-primary hover:bg-primary/90"
                >
                Generate Invite
                </Button>
            </DialogFooter>
            </form>
        ) : (
            <div className="space-y-4 py-4">
            <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">
                Share this link:
                </p>
                <p className="font-mono text-sm break-all">{inviteLink}</p>
            </div>
            <Button
                onClick={handleCopyLink}
                className="w-full h-12 bg-primary hover:bg-primary/90"
            >
                {copied ? (
                <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                </>
                ) : (
                <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Link
                </>
                )}
            </Button>
            </div>
        )}
        </DialogContent>
    </Dialog>

    <Dialog open={budgetDialogOpen} onOpenChange={setBudgetDialogOpen}>
        <DialogContent>
        <form onSubmit={handleSetBudget}>
            <DialogHeader>
            <DialogTitle>Set Category Budget</DialogTitle>
            <DialogDescription>
                Set spending limits for categories
            </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="budget-category">Category</Label>
                <Select
                value={budgetCategory}
                onValueChange={setBudgetCategory}
                >
                <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                    {getAllCategories().map((cat) => (
                    <SelectItem key={cat} value={cat}>
                        {getCategoryIcon(cat)} {cat}
                    </SelectItem>
                    ))}
                </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label>Budget Type</Label>
                <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={() => setBudgetType("amount")}
                    className={`p-3 rounded-xl border-2 transition-all ${
                    budgetType === "amount"
                        ? "border-primary bg-primary/10"
                        : "border-border"
                    }`}
                >
                    <DollarSign className="h-4 w-4 mx-auto mb-1" />
                    <span className="text-sm font-medium">Fixed Amount</span>
                </button>
                <button
                    type="button"
                    onClick={() => setBudgetType("percentage")}
                    className={`p-3 rounded-xl border-2 transition-all ${
                    budgetType === "percentage"
                        ? "border-primary bg-primary/10"
                        : "border-border"
                    }`}
                >
                    <Percent className="h-4 w-4 mx-auto mb-1" />
                    <span className="text-sm font-medium">% of Income</span>
                </button>
                </div>
            </div>

            {budgetType === "amount" ? (
                <div className="space-y-2">
                <Label htmlFor="budget-amount">Budget Amount</Label>
                <Input
                    id="budget-amount"
                    type="number"
                    step="0.01"
                    placeholder="500.00"
                    value={budgetAmount}
                    onChange={(e) => setBudgetAmount(e.target.value)}
                    required
                    className="h-12"
                />
                </div>
            ) : (
                <div className="space-y-2">
                <Label htmlFor="budget-percentage">
                    Percentage of Income
                </Label>
                <Input
                    id="budget-percentage"
                    type="number"
                    step="1"
                    min="1"
                    max="100"
                    placeholder="10"
                    value={budgetPercentage}
                    onChange={(e) => setBudgetPercentage(e.target.value)}
                    required
                    className="h-12"
                />
                {monthlyIncome && budgetPercentage && (
                    <p className="text-sm text-muted-foreground">
                    = $
                    {(
                        (monthlyIncome.amount * parseFloat(budgetPercentage)) /
                        100
                    ).toFixed(2)}{" "}
                    per month
                    </p>
                )}
                </div>
            )}
            </div>

            <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={() => setBudgetDialogOpen(false)}
            >
                Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
                Set Budget
            </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>

    <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent>
        <form onSubmit={handleAddCategory}>
            <DialogHeader>
            <DialogTitle>Create Custom Category</DialogTitle>
            <DialogDescription>Add a new expense category</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="category-name">Category Name</Label>
                <Input
                id="category-name"
                placeholder="e.g., Pets, Education"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
                className="h-12"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="category-icon">Icon (Emoji)</Label>
                <Input
                id="category-icon"
                placeholder="🐕"
                value={categoryIcon}
                onChange={(e) => setCategoryIcon(e.target.value)}
                maxLength={2}
                className="h-12"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="category-color">Color</Label>
                <div className="flex gap-2">
                <Input
                    id="category-color"
                    type="color"
                    value={categoryColor}
                    onChange={(e) => setCategoryColor(e.target.value)}
                    className="h-12 w-20"
                />
                <Input
                    value={categoryColor}
                    onChange={(e) => setCategoryColor(e.target.value)}
                    className="h-12 flex-1"
                    placeholder="#AED581"
                />
                </div>
            </div>
            </div>

            <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={() => setCategoryDialogOpen(false)}
            >
                Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
                Create
            </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>

    <Dialog open={incomeDialogOpen} onOpenChange={setIncomeDialogOpen}>
        <DialogContent>
        <form onSubmit={handleSetIncome}>
            <DialogHeader>
            <DialogTitle>Set Monthly Income</DialogTitle>
            <DialogDescription>
                Your income helps calculate percentage-based budgets
            </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="income">Monthly Income</Label>
                <Input
                id="income"
                type="number"
                step="0.01"
                placeholder="5000.00"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                required
                className="h-12"
                />
            </div>
            </div>

            <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={() => setIncomeDialogOpen(false)}
            >
                Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
                Save
            </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>

    <Dialog
        open={sharedIncomeDialogOpen}
        onOpenChange={setSharedIncomeDialogOpen}
    >
        <DialogContent>
        <form onSubmit={handleSetSharedIncome}>
            <DialogHeader>
            <DialogTitle>Set Shared Income Contribution</DialogTitle>
            <DialogDescription>
                How much do you contribute to the shared budget each month?
            </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="shared-contribution">
                Your Monthly Contribution
                </Label>
                <Input
                id="shared-contribution"
                type="number"
                step="0.01"
                placeholder="2500.00"
                value={sharedContribution}
                onChange={(e) => setSharedContribution(e.target.value)}
                required
                className="h-12"
                />
                <p className="text-xs text-muted-foreground">
                Total shared income: $
                {sharedIncome?.totalAmount.toLocaleString() || "0"}
                </p>
            </div>
            </div>

            <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={() => setSharedIncomeDialogOpen(false)}
            >
                Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
                Save
            </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>

    <Dialog open={addIncomeDialogOpen} onOpenChange={setAddIncomeDialogOpen}>
        <DialogContent>
        <form onSubmit={handleAddIncomeEntry}>
            <DialogHeader>
            <DialogTitle>Add Income Entry</DialogTitle>
            <DialogDescription>
                Add additional income for bi-weekly pay, bonuses, or other
                income
            </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="additional-amount">Amount</Label>
                <Input
                id="additional-amount"
                type="number"
                step="0.01"
                placeholder="500.00"
                value={additionalIncomeAmount}
                onChange={(e) => setAdditionalIncomeAmount(e.target.value)}
                required
                className="h-12"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="additional-description">Description</Label>
                <Input
                id="additional-description"
                type="text"
                placeholder="e.g., Bonus, Extra paycheck"
                value={additionalIncomeDescription}
                onChange={(e) =>
                    setAdditionalIncomeDescription(e.target.value)
                }
                required
                className="h-12"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="additional-date">Date</Label>
                <Input
                id="additional-date"
                type="date"
                value={additionalIncomeDate}
                onChange={(e) => setAdditionalIncomeDate(e.target.value)}
                required
                className="h-12"
                />
            </div>
            </div>

            <DialogFooter>
            <Button
                type="button"
                variant="outline"
                onClick={() => setAddIncomeDialogOpen(false)}
            >
                Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
                Add Income
            </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>
    </div>
);
}
