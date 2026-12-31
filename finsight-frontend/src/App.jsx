import { useState, useEffect } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8081/api";

function getToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset)
    .toISOString().slice(0, 10);
}

function emptyForm() {
  return {
    title: "",
    type: "EXPENSE",
    amount: "",
    category: "",
    date: getToday()
  };
}

function App() {
  const [analytics, setAnalytics] = useState({});
  const [insights, setInsights] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Financial Advisor
  const [advisor, setAdvisor] = useState(null);
  const [advisorError, setAdvisorError] = useState("");

  // Expense Prediction
  const [prediction, setPrediction] = useState(null);
  const [predictionError, setPredictionError] = useState("");

  // Monthly Budget Planner
  const [budgetMonth, setBudgetMonth] = useState(
    getToday().slice(0, 7)
  );
  const [budgetAmount, setBudgetAmount] = useState("");
  const [savedBudget, setSavedBudget] = useState(null);
  const [budgetMessage, setBudgetMessage] = useState("");
  const [budgetLoading, setBudgetLoading] = useState(false);

  // Monthly Financial Report - NEW
  const [reportMonth, setReportMonth] = useState(
    getToday().slice(0, 7)
  );
  const [report, setReport] = useState(null);
  const [reportError, setReportError] = useState("");
  const [reportLoading, setReportLoading] = useState(false);

  // Load Dashboard
  const loadDashboard = async () => {
    try {
      const [analyticsRes, insightsRes, historyRes] =
        await Promise.all([
          fetch(`${API}/analytics`),
          fetch(`${API}/insights`),
          fetch(`${API}/transactions`)
        ]);

      if (!analyticsRes.ok || !insightsRes.ok || !historyRes.ok) {
        throw new Error("Unable to load dashboard");
      }

      setAnalytics(await analyticsRes.json());
      setInsights(await insightsRes.json());
      setTransactions(await historyRes.json());

    } catch (error) {
      console.error(error);
      setMessage("Cannot connect to backend.");
    }

    // Load Financial Advisor
    try {
      const response = await fetch(`${API}/advisor`);

      if (!response.ok) {
        throw new Error("Unable to load advisor");
      }

      setAdvisor(await response.json());
      setAdvisorError("");

    } catch (error) {
      console.error(error);
      setAdvisor(null);
      setAdvisorError("Cannot load financial advisor.");
    }

    // Load Expense Prediction
    try {
      const response = await fetch(`${API}/prediction`);

      if (!response.ok) {
        throw new Error("Unable to load prediction");
      }

      setPrediction(await response.json());
      setPredictionError("");

    } catch (error) {
      console.error(error);
      setPrediction(null);
      setPredictionError("Cannot load expense prediction.");
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Load Budget
  useEffect(() => {
    let cancelled = false;

    const loadBudget = async () => {
      setSavedBudget(null);
      setBudgetAmount("");
      setBudgetMessage("");

      if (!budgetMonth) {
        setBudgetLoading(false);
        return;
      }

      setBudgetLoading(true);

      try {
        const response = await fetch(
          `${API}/budgets/${budgetMonth}`
        );

        if (cancelled) return;

        if (response.status === 404) {
          setBudgetMessage("No budget set for this month.");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load budget");
        }

        const data = await response.json();

        if (cancelled) return;

        setSavedBudget(Number(data.amount));
        setBudgetAmount(String(data.amount));

      } catch (error) {
        if (!cancelled) {
          console.error(error);
          setBudgetMessage("Error loading budget.");
        }
      } finally {
        if (!cancelled) {
          setBudgetLoading(false);
        }
      }
    };

    loadBudget();

    return () => {
      cancelled = true;
    };
  }, [budgetMonth]);

  // Load Monthly Financial Report - NEW
  useEffect(() => {
    let cancelled = false;

    const loadReport = async () => {
      setReport(null);
      setReportError("");

      if (!reportMonth) {
        setReportLoading(false);
        return;
      }

      setReportLoading(true);

      try {
        const response = await fetch(
          `${API}/reports/${reportMonth}`
        );

        if (!response.ok) {
          throw new Error("Unable to load report");
        }

        const data = await response.json();

        if (!cancelled) {
          setReport(data);
        }

      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setReportError("Cannot load monthly report.");
        }
      } finally {
        if (!cancelled) {
          setReportLoading(false);
        }
      }
    };

    loadReport();

    return () => {
      cancelled = true;
    };
  }, [reportMonth, transactions]);

  // Save Budget
  const handleBudgetSave = async (e) => {
    e.preventDefault();

    const amount = Number(budgetAmount);

    if (!budgetMonth || !Number.isFinite(amount) || amount <= 0) {
      setBudgetMessage("Enter a valid budget amount.");
      return;
    }

    try {
      const response = await fetch(`${API}/budgets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          month: budgetMonth,
          amount: amount
        })
      });

      if (!response.ok) {
        throw new Error("Failed to save budget");
      }

      setSavedBudget(amount);
      setBudgetMessage("Budget saved successfully!");

    } catch (error) {
      console.error(error);
      setBudgetMessage("Error saving budget.");
    }
  };

  // Currency Formatting
  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(value || 0);

  // Download Monthly Report as CSV - NEW
  const downloadReport = () => {
    if (!report) return;

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = [
      ["FinSight AI - Monthly Report"],
      ["Month", report.month],
      ["Total Income", report.totalIncome],
      ["Total Expenses", report.totalExpenses],
      ["Balance", report.balance],
      ["Savings Rate (%)", report.savingsRate],
      [],
      ["Category", "Amount"],
      ...Object.entries(report.categoryBreakdown || {})
    ];

    const csv = rows
      .map(row => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `FinSight-Report-${report.month}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // Handle Form Changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or Update Transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    const isEditing = editingId !== null;

    try {
      const url = isEditing
        ? `${API}/transactions/${editingId}`
        : `${API}/transactions`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount)
        })
      });

      if (!response.ok) {
        throw new Error("Failed to save transaction");
      }

      setMessage(
        isEditing
          ? "Transaction updated successfully!"
          : "Transaction saved successfully!"
      );

      setForm(emptyForm());
      setEditingId(null);

      await loadDashboard();

    } catch (error) {
      setMessage("Error saving transaction.");
      console.error(error);
    }
  };

  // Edit Transaction
  const handleEdit = (transaction) => {
    setEditingId(transaction.id);

    setForm({
      title: transaction.title || "",
      type: transaction.type?.toUpperCase() || "EXPENSE",
      amount: String(transaction.amount ?? ""),
      category: transaction.category || "",
      date: transaction.date || getToday()
    });

    setMessage("Editing transaction. Update the details below.");

    document.getElementById("transaction-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Cancel Edit
  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm());
    setMessage("Edit cancelled.");
  };

  // Delete Transaction
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API}/transactions/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete transaction");
      }

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm());
      }

      setMessage("Transaction deleted successfully!");
      await loadDashboard();

    } catch (error) {
      setMessage("Error deleting transaction.");
      console.error(error);
    }
  };

  // Financial Overview
  const income = Number(analytics.totalIncome || 0);
  const expenses = Number(analytics.totalExpenses || 0);
  const balance = Number(analytics.balance || 0);
  const savingsRate = Number(analytics.savingsPercentage || 0);

  const maxAmount = Math.max(income, expenses, 1);

  // Financial Health Score
  const healthScore = Math.max(
    0,
    Math.min(100, Number(advisor?.healthScore || 0))
  );

  // Monthly Budget Calculations
  const monthlyExpenses = transactions
    .filter((t) =>
      t.type?.toUpperCase() === "EXPENSE" &&
      String(t.date || "").startsWith(budgetMonth) &&
      budgetMonth !== ""
    )
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const remainingBudget = savedBudget !== null
    ? savedBudget - monthlyExpenses
    : 0;

  const budgetUsed = savedBudget > 0
    ? (monthlyExpenses / savedBudget) * 100
    : 0;

  const budgetStatus =
    budgetUsed >= 100
      ? "danger"
      : budgetUsed >= 80
        ? "warning"
        : "healthy";

  // Spending by Category
  const categoryTotals = {};

  transactions.forEach((t) => {
    if (t.type?.toUpperCase() === "EXPENSE") {
      const category = t.category?.trim() || "Other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) + Number(t.amount || 0);
    }
  });

  const chartColors = [
    "#f0d18b", "#c68c54", "#9d7b49", "#e5b8a0", "#78674e"
  ];

  let chartOffset = 0;

  const spendingCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount], index) => {
      const start = chartOffset;
      const percent = expenses > 0
        ? (amount / expenses) * 100
        : 0;

      chartOffset += percent;

      return {
        name,
        amount,
        percent,
        start,
        end: chartOffset,
        color: chartColors[index % chartColors.length]
      };
    });

  const donutBackground = spendingCategories.length
    ? `conic-gradient(${spendingCategories
        .map((c) => `${c.color} ${c.start}% ${c.end}%`)
        .join(", ")})`
    : "#292622";

  return (
    <main className="dashboard">

      {/* Header */}
      <header className="header">
        <div className="brand">
          <div className="brand-logo">F</div>
          <div>
            <h1>FinSight AI</h1>
            <p>Personal Finance Dashboard</p>
          </div>
        </div>

        <div className="header-status">
          <span className="status-dot"></span>
          Finance Dashboard
        </div>
      </header>

      {/* Financial Overview */}
      <section className="overview">
        <h2>Financial Overview</h2>

        <div className="cards">
          <div className="card income-card">
            <div className="card-icon">↗</div>
            <h3>Total Income</h3>
            <p>{money(income)}</p>
          </div>

          <div className="card expense-card">
            <div className="card-icon">↘</div>
            <h3>Total Expenses</h3>
            <p>{money(expenses)}</p>
          </div>

          <div className="card balance-card">
            <div className="card-icon">₹</div>
            <h3>Balance</h3>
            <p>{money(balance)}</p>
          </div>

          <div className="card savings-card">
            <div className="card-icon">%</div>
            <h3>Savings Rate</h3>
            <p>{savingsRate.toFixed(1)}%</p>
          </div>
        </div>
      </section>

      {/* Analytics */}
      <div className="analytics-grid">
        <section className="chart-panel">
          <h2>Income vs. Expenses</h2>

          <div className="chart-row">
            <div className="chart-label">
              <span>Income</span>
              <strong>{money(income)}</strong>
            </div>

            <div className="bar-track">
              <div
                className="bar-fill income-bar"
                style={{ width: `${(income / maxAmount) * 100}%` }}
              />
            </div>
          </div>

          <div className="chart-row">
            <div className="chart-label">
              <span>Expenses</span>
              <strong>{money(expenses)}</strong>
            </div>

            <div className="bar-track">
              <div
                className="bar-fill expense-bar"
                style={{ width: `${(expenses / maxAmount) * 100}%` }}
              />
            </div>
          </div>
        </section>

        <section className="insights">
          <h2>💡 Smart Insights</h2>

          {insights.length === 0 ? (
            <p>No insights available yet.</p>
          ) : (
            insights.map((insight, index) => (
              <div className="insight-item" key={index}>
                <span className="insight-icon">✦</span>
                <p>{insight}</p>
              </div>
            ))
          )}
        </section>
      </div>

      {/* Financial Advisor */}
      {/* Savings Rate Visualization */}
<section className="savings-visual-panel">
  <h2>📈 Savings Overview</h2>

  <p className="savings-description">
    Track how much of your income you are saving.
  </p>

  <div className="savings-visual-layout">

    <div
      className="savings-ring"
      style={{
        background: `conic-gradient(
          #f0d18b 0%,
          #b88636 ${Math.max(0, Math.min(100, savingsRate))}%,
          #302b23 ${Math.max(0, Math.min(100, savingsRate))}% 100%
        )`
      }}
      role="img"
      aria-label={`Savings rate ${savingsRate.toFixed(1)} percent`}
    >
      <div className="savings-ring-center">
        <strong>{savingsRate.toFixed(1)}%</strong>
        <span>Savings Rate</span>
      </div>
    </div>

    <div className="savings-visual-stats">
      <div className="savings-visual-stat">
        <span>Total Income</span>
        <strong>{money(income)}</strong>
      </div>

      <div className="savings-visual-stat">
        <span>Total Expenses</span>
        <strong>{money(expenses)}</strong>
      </div>

      <div className="savings-visual-stat">
        <span>Available Balance</span>
        <strong>{money(balance)}</strong>
      </div>
    </div>

  </div>
</section>
      <section className="advisor-panel">
        <h2>✨ AI Financial Advisor</h2>

        <p className="advisor-description">
          Personalized, rule-based suggestions based on your
          transaction history.
        </p>

        {advisorError && (
          <p className="message">{advisorError}</p>
        )}

        {!advisor && !advisorError && (
          <p>Loading financial advisor...</p>
        )}

        {advisor && (
          <>
            <div className="advisor-score">
              <span>Financial Health Score</span>
              <strong>{healthScore}/100</strong>
            </div>

            <div
              className="advisor-track"
              role="progressbar"
              aria-label="Financial health score"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={healthScore}
            >
              <div
                className="advisor-fill"
                style={{ width: `${healthScore}%` }}
              />
            </div>

            <div className="advisor-stats">
              <div className="advisor-stat">
                <span>Savings Rate</span>
                <strong>
                  {Number(advisor.savingsRate || 0).toFixed(1)}%
                </strong>
              </div>

              <div className="advisor-stat">
                <span>Available Balance</span>
                <strong>{money(advisor.balance)}</strong>
              </div>

              <div className="advisor-stat">
                <span>Highest Spending Category</span>
                <strong>{advisor.highestCategory || "None"}</strong>
              </div>
            </div>

            <h3>💡 Personalized Suggestions</h3>

            <div className="advisor-suggestions">
              {(advisor.suggestions || []).map((suggestion, index) => (
                <div className="advisor-suggestion" key={index}>
                  <span>✦</span>
                  <p>{suggestion}</p>
                </div>
              ))}
            </div>

            <p className="advisor-note">
              The score is based on your savings rate, not a
              comprehensive assessment of financial health.
            </p>
          </>
        )}
      </section>

      {/* Expense Prediction */}
      <section className="prediction-panel">
        <h2>🔮 Expense Prediction</h2>

        <p className="prediction-description">
          Estimated expenses and balance using a 10% increase
          over recorded expenses.
        </p>

        {predictionError && (
          <p className="message">{predictionError}</p>
        )}

        {!prediction && !predictionError && (
          <p>Loading expense prediction...</p>
        )}

        {prediction && (
          <>
            <div className="prediction-stats">
              <div className="prediction-stat">
                <span>Current Expenses</span>
                <strong>{money(prediction.totalExpenses)}</strong>
              </div>

              <div className="prediction-stat">
                <span>Predicted Expenses</span>
                <strong>{money(prediction.predictedExpenses)}</strong>
              </div>

              <div className="prediction-stat">
                <span>Predicted Balance</span>
                <strong>{money(prediction.predictedBalance)}</strong>
              </div>
            </div>

            <div className={
              Number(prediction.totalIncome) <= 0
                ? "prediction-alert warning"
                : Number(prediction.predictedBalance) < 0
                  ? "prediction-alert danger"
                  : "prediction-alert healthy"
            }>
              {prediction.warning}
            </div>

            <p className="prediction-note">
              Baseline estimate using all recorded transactions,
              not a month-specific forecast.
            </p>
          </>
        )}
      </section>

      {/* Monthly Budget Planner */}
      <section className="budget-panel">
        <h2>Monthly Budget Planner</h2>

        <p className="budget-description">
          Set a monthly spending limit and track your progress.
        </p>

        <form onSubmit={handleBudgetSave}>
          <div className="budget-form-grid">
            <label>
              Select Month
              <input
                type="month"
                value={budgetMonth}
                onChange={(e) => setBudgetMonth(e.target.value)}
                required
              />
            </label>

            <label>
              Monthly Budget (₹)
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter monthly budget"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                required
              />
            </label>
          </div>

          <button
            type="submit"
            className="save-btn"
            disabled={budgetLoading || !budgetMonth}
          >
            {savedBudget !== null ? "Update Budget" : "Save Budget"}
          </button>
        </form>

        {budgetMessage && (
          <p className="message">{budgetMessage}</p>
        )}

        {budgetLoading && <p>Loading budget...</p>}

        {savedBudget !== null && (
          <div className="budget-summary">
            <div className="budget-stats">
              <div className="budget-stat">
                <span>Monthly Budget</span>
                <strong>{money(savedBudget)}</strong>
              </div>

              <div className="budget-stat">
                <span>Monthly Expenses</span>
                <strong>{money(monthlyExpenses)}</strong>
              </div>

              <div className="budget-stat">
                <span>
                  {remainingBudget < 0
                    ? "Over Budget"
                    : "Remaining Budget"}
                </span>
                <strong>{money(Math.abs(remainingBudget))}</strong>
              </div>
            </div>

            <div className="budget-progress-label">
              <span>Budget Used</span>
              <strong>{budgetUsed.toFixed(1)}%</strong>
            </div>

            <div
              className="budget-progress-track"
              role="progressbar"
              aria-label="Monthly budget used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(budgetUsed, 100)}
            >
              <div
                className={`budget-progress-fill ${budgetStatus}`}
                style={{ width: `${Math.min(budgetUsed, 100)}%` }}
              />
            </div>

            <div className={`budget-alert ${budgetStatus}`}>
              {budgetUsed > 100
                ? "⚠️ You have exceeded your monthly budget!"
                : budgetUsed === 100
                  ? "⚠️ You have used your entire monthly budget."
                  : budgetUsed >= 80
                    ? "⚠️ Warning: You have used 80% or more of your budget."
                    : "✓ Your spending is within budget."}
            </div>
          </div>
        )}
      </section>

      {/* Monthly Financial Report - NEW */}
      <section className="budget-panel">
        <h2>📊 Monthly Financial Report</h2>

        <p className="budget-description">
          View and download your monthly financial summary.
        </p>

        <div className="budget-form-grid">
          <label>
            Select Report Month
            <input
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
            />
          </label>
        </div>

        {reportLoading && <p>Loading report...</p>}

        {reportError && (
          <p className="message">{reportError}</p>
        )}

        {report && !reportLoading && (
          <div className="budget-summary">
            <div className="budget-stats">
              <div className="budget-stat">
                <span>Monthly Income</span>
                <strong>{money(report.totalIncome)}</strong>
              </div>

              <div className="budget-stat">
                <span>Monthly Expenses</span>
                <strong>{money(report.totalExpenses)}</strong>
              </div>

              <div className="budget-stat">
                <span>Monthly Balance</span>
                <strong>{money(report.balance)}</strong>
              </div>

              <div className="budget-stat">
                <span>Savings Rate</span>
                <strong>
                  {Number(report.savingsRate || 0).toFixed(1)}%
                </strong>
              </div>
            </div>

            <h3>Category Breakdown</h3>

            {Object.entries(report.categoryBreakdown || {}).length === 0 ? (
              <p>No expenses recorded for this month.</p>
            ) : (
              <div className="category-list">
                {Object.entries(report.categoryBreakdown)
                  .map(([category, amount]) => (
                    <div className="category-row" key={category}>
                      <span>{category}</span>
                      <strong>{money(amount)}</strong>
                    </div>
                  ))}
              </div>
            )}

            <button
              type="button"
              className="save-btn"
              onClick={downloadReport}
            >
              Download CSV Report
            </button>
          </div>
        )}
      </section>

      {/* Spending by Category */}
      <section className="spending-panel">
        <h2>Spending by Category</h2>

        {spendingCategories.length === 0 ? (
          <p>Add an expense to see your spending breakdown.</p>
        ) : (
          <div className="spending-layout">
            <div
              className="spending-donut"
              style={{ background: donutBackground }}
              role="img"
              aria-label="Expense breakdown by category"
            >
              <div className="donut-center">
                <span>Total expenses</span>
                <strong>{money(expenses)}</strong>
              </div>
            </div>

            <div className="category-list">
              {spendingCategories.map((c) => (
                <div className="category-row" key={c.name}>
                  <span
                    className="category-dot"
                    style={{ background: c.color }}
                  />
                  <span>{c.name}</span>
                  <strong>{money(c.amount)}</strong>
                  <span>{c.percent.toFixed(1)}%</span>
                </div>
              ))}

              <p className="top-category">
                Highest spending:{" "}
                <strong>{spendingCategories[0].name}</strong>
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Add or Edit Transaction */}
      <section className="form-panel" id="transaction-form">
        <h2>
          {editingId !== null
            ? "Edit Transaction"
            : "Add Transaction"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Title
              <input
                name="title"
                placeholder="e.g. Lunch"
                value={form.title}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Type
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </label>

            <label>
              Amount (₹)
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={form.amount}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Category
              <input
                name="category"
                placeholder="e.g. Food, Salary"
                value={form.category}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Date
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="save-btn">
              {editingId !== null
                ? "Update Transaction"
                : "Save Transaction"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={handleCancel}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {message && <p className="message">{message}</p>}
      </section>

      {/* Transaction History */}
      <section className="history-panel">
        <h2>Transaction History</h2>

        {transactions.length === 0 ? (
          <p>No transactions found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{t.title}</td>

                    <td>
                      <span className={
                        t.type?.toUpperCase() === "INCOME"
                          ? "income-tag"
                          : "expense-tag"
                      }>
                        {t.type}
                      </span>
                    </td>

                    <td>{money(t.amount)}</td>
                    <td>{t.category}</td>
                    <td>{t.date}</td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(t)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(t.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </main>
  );
}

export default App;