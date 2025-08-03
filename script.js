let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function addTransaction() {
  const description = document.getElementById("description").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;

  if (!description || isNaN(amount)) return;

  const transaction = {
    id: Date.now(),
    description,
    amount,
    type
  };

  transactions.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactions));

  document.getElementById("description").value = "";
  document.getElementById("amount").value = "";

  displayTransactions(transactions);
  updateSummary();
  updateChart();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  displayTransactions(transactions);
  updateSummary();
  updateChart();
}

function displayTransactions(filteredTransactions) {
  const list = document.getElementById("transactionList");
  list.innerHTML = "";

  filteredTransactions.forEach(t => {
    const item = document.createElement("div");
    item.className = `transaction ${t.type}`;
    item.innerHTML = `
      <p><strong>${t.description}</strong></p>
      <p>₹${t.amount.toFixed(2)}</p>
      <button onclick="deleteTransaction(${t.id})">Delete</button>
    `;
    list.appendChild(item);
  });
}

function filterTransactions(type) {
  if (type === "All") {
    displayTransactions(transactions);
  } else {
    const filtered = transactions.filter(t => t.type === type);
    displayTransactions(filtered);
  }
}

function updateSummary() {
  const income = transactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  document.getElementById("totalIncome").textContent = income.toFixed(2);
  document.getElementById("totalExpense").textContent = expense.toFixed(2);
  document.getElementById("balance").textContent = (income - expense).toFixed(2);
}

let chart;

function updateChart() {
  const categories = {};
  transactions.filter(t => t.type === "Expense").forEach(t => {
    categories[t.description] = (categories[t.description] || 0) + t.amount;
  });

  const ctx = document.getElementById("expenseChart").getContext("2d");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(categories),
      datasets: [
        {
          label: "Expenses",
          data: Object.values(categories),
          backgroundColor: [
            "#ff6384",
            "#36a2eb",
            "#cc65fe",
            "#ffce56",
            "#2ecc71",
            "#f39c12"
          ]
        }
      ]
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  displayTransactions(transactions);
  updateSummary();
  updateChart();

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    document.getElementById("themeSwitcher").checked = true;
  }
});

// Theme toggle
const themeToggle = document.getElementById("themeSwitcher");
themeToggle.addEventListener("change", () => {
  document.body.classList.toggle("light-theme");
  localStorage.setItem("theme", document.body.classList.contains("light-theme") ? "light" : "dark");
});