import { useBudget } from "@/src/context/BudgetContext";
import { AlertCircle, DollarSign, TrendingUp, Wallet } from "lucide-react";
import { Card, CardContent } from "@/src/components/ui/card";

export default function CoopPage() {
const {
	expenses,
	currentUser,
	sharedAccounts,
	getAllCategories,
	getCategoryColor,
	getCategoryIcon,
	getBudgetUsage,
	sharedIncome,
} = useBudget();


const sharedExpenses = expenses.filter((e) => e.type === "shared");
const currentMonth = new Date().toISOString().slice(0, 7);
const currentMonthSharedExpenses = sharedExpenses.filter((e) =>
	e.date.startsWith(currentMonth),
);

const sharedTotal = currentMonthSharedExpenses.reduce(
	(sum, e) => sum + e.amount,
	0,
);
const totalSharedIncome = sharedIncome?.totalAmount || 0;
const sharedRemaining = totalSharedIncome - sharedTotal;
const sharedRemainingPercentage =
	totalSharedIncome > 0 ? (sharedRemaining / totalSharedIncome) * 100 : 0;


const allCategories = getAllCategories();
const categoryBreakdown = allCategories
	.map((category) => {
	const categoryExpenses = currentMonthSharedExpenses.filter(
		(e) => e.category === category,
	);
	const total = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
	const budgetUsage = getBudgetUsage(category);
	return {
		category,
		total,
		count: categoryExpenses.length,
		budgetUsage,
	};
	})
	.filter((c) => c.total > 0);


categoryBreakdown.sort((a, b) => b.total - a.total);


const recentExpenses = [...sharedExpenses].slice(0, 5);

return (
	<div className="space-y-4 pb-4">
	{/* Header */}
	<div>
		<h2 className="text-2xl font-bold">Co-op Budget</h2>
		<p className="text-muted-foreground">Shared expenses & accounts</p>
	</div>

	{/* Shared Income & Remaining */}
	<div className="grid grid-cols-2 gap-3">
		<Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5">
		<CardContent className="p-4">
			<div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
			<DollarSign className="h-4 w-4" />
			<span>Shared Income</span>
			</div>
			<p className="text-2xl font-bold text-primary">
			${totalSharedIncome.toLocaleString()}
			</p>
			{sharedIncome && (
			<p className="text-xs text-muted-foreground mt-2">
				You: ${sharedIncome.contributions.user1?.toLocaleString() || 0}
			</p>
			)}
		</CardContent>
		</Card>

		<Card
		className={`border-2 ${sharedRemaining >= 0 ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5"}`}
		>
		<CardContent className="p-4">
			<div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
			<Wallet className="h-4 w-4" />
			<span>Remaining</span>
			</div>
			<p
			className={`text-2xl font-bold ${sharedRemaining >= 0 ? "text-primary" : "text-destructive"}`}
			>
			${Math.abs(sharedRemaining).toFixed(2)}
			</p>
			<p className="text-xs text-muted-foreground mt-1">
			{sharedRemainingPercentage.toFixed(0)}% left
			</p>
		</CardContent>
		</Card>
	</div>

	{/* Total Shared Spending */}
	<Card className="border-2 border-border bg-gradient-to-br from-secondary to-background">
		<CardContent className="p-5">
		<div className="flex items-center justify-between mb-3">
			<div className="flex items-center gap-2">
			<TrendingUp className="h-5 w-5 text-primary" />
			<h3 className="font-semibold">Total Shared Spending</h3>
			</div>
		</div>
		<p className="text-4xl font-bold mb-2">${sharedTotal.toFixed(2)}</p>
		<p className="text-sm text-muted-foreground">
			This month • {currentMonthSharedExpenses.length} transactions
		</p>
		{totalSharedIncome > 0 && (
			<div className="mt-4">
			<div className="flex justify-between text-xs mb-1">
				<span className="text-muted-foreground">Budget usage</span>
				<span className="font-medium">
				{((sharedTotal / totalSharedIncome) * 100).toFixed(0)}%
				</span>
			</div>
			<div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
				<div
				className="h-full bg-primary rounded-full transition-all"
				style={{
					width: `${Math.min((sharedTotal / totalSharedIncome) * 100, 100)}%`,
				}}
				/>
			</div>
			</div>
		)}
		</CardContent>
	</Card>

	{/* Shared Accounts Summary */}
	<div>
		<h3 className="font-semibold mb-3 px-1">Shared Accounts</h3>
		<div className="grid grid-cols-1 gap-2">
		{sharedAccounts.map((account) => {
			const accountExpenses = currentMonthSharedExpenses.filter(
			(e) => e.sharedAccountId === account.id,
			);
			const accountTotal = accountExpenses.reduce(
			(sum, e) => sum + e.amount,
			0,
			);

			return (
			<Card
				key={account.id}
				className="border-2"
				style={{ borderColor: `${account.color}40` }}
			>
				<CardContent className="p-4">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-3">
					<div
						className="w-3 h-3 rounded-full flex-shrink-0"
						style={{ backgroundColor: account.color }}
					/>
					<div>
						<p className="font-semibold">{account.name}</p>
						<p className="text-xs text-muted-foreground">
						{accountExpenses.length} transactions this month
						</p>
					</div>
					</div>
					<p className="text-xl font-bold">
					${accountTotal.toFixed(2)}
					</p>
				</div>
				</CardContent>
			</Card>
			);
		})}
		</div>
	</div>

	{/* Category Breakdown */}
	<div>
		<h3 className="font-semibold mb-3 px-1">Shared Spending by Category</h3>
		<div className="space-y-2">
		{categoryBreakdown.length > 0 ? (
			categoryBreakdown.map(({ category, total, count, budgetUsage }) => {
			const percentage = (total / sharedTotal) * 100;
			const color = getCategoryColor(category);
			const icon = getCategoryIcon(category);

			return (
				<Card
				key={category}
				className="border-2"
				style={{
					borderColor: budgetUsage.isWarning
					? "#ef4444"
					: `${color}40`,
				}}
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
							{count} shared transaction{count !== 1 ? "s" : ""}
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
						backgroundColor: budgetUsage.isWarning
							? "#ef4444"
							: color,
						}}
					/>
					</div>
					{budgetUsage.limit > 0 && (
					<div className="mt-2 flex justify-between text-xs">
						<span
						className={
							budgetUsage.isWarning
							? "text-destructive font-medium"
							: "text-muted-foreground"
						}
						>
						{budgetUsage.percentage.toFixed(0)}% of budget
						</span>
						<span className="text-muted-foreground">
						${(budgetUsage.limit - budgetUsage.spent).toFixed(2)}{" "}
						left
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
				<p className="text-muted-foreground">
				No shared expenses this month
				</p>
			</CardContent>
			</Card>
		)}
		</div>
	</div>

	{/* Recent Shared Activity */}
	{recentExpenses.length > 0 && (
		<div>
		<h3 className="font-semibold mb-3 px-1">Recent Shared Activity</h3>
		<div className="space-y-2">
			{recentExpenses.map((expense) => {
			const account = sharedAccounts.find(
				(a) => a.id === expense.sharedAccountId,
			);
			const color = getCategoryColor(expense.category);
			const icon = getCategoryIcon(expense.category);
			const isCurrentUser = expense.userId === currentUser.id;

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
						<p className="font-semibold">{expense.description}</p>
						<div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
						<span
							className="px-2 py-0.5 rounded-full"
							style={{
							backgroundColor: `${color}20`,
							color: color,
							}}
						>
							{expense.category}
						</span>
						{account && (
							<span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary">
							{account.name}
							</span>
						)}
						<span className="px-2 py-0.5 rounded-full bg-secondary">
							{isCurrentUser ? "You" : "Partner"}
						</span>
						</div>
						<p className="text-xs text-muted-foreground mt-1">
						{new Date(expense.date).toLocaleDateString("en-US", {
							month: "short",
							day: "numeric",
						})}
						</p>
					</div>
					<p className="text-xl font-bold">
						${expense.amount.toFixed(2)}
					</p>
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
