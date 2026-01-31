
// DOM Elements
const form = document.getElementById("transactionForm");
const dateInput = document.getElementById("date");
const descInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const errorMsg = document.getElementById("errorMsg");

const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const netBalanceEl = document.getElementById("netBalance");
const tableBody = document.getElementById("transactionTableBody");
const filterCategory = document.getElementById("filterCategory");

const exportBtn = document.getElementById("exportBtn");
const importFile = document.getElementById("importFile");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let chartInstance = null;


// Chart Initialization
function renderChart() {
  const ctx = document.getElementById("expenseChart").getContext("2d");
  const expenseCategories = {};

  transactions
    .filter(t => t.type === "expense")
    .forEach(t => {
      expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
    });

  const data = {
    labels: Object.keys(expenseCategories),
    datasets: [{
      data: Object.values(expenseCategories),
      backgroundColor: [
        "#ff7675", "#74b9ff", "#55efc4", "#ffeaa7", "#a29bfe", "#fab1a0"
      ],
      borderWidth: 1
    }]
  };

  if (chartInstance) chartInstance.destroy(); // destroy old chart before re-render
  chartInstance = new Chart(ctx, {
    type: "pie",
    data: data,
    options: {
      plugins: {
        legend: {
          labels: { color: "#fff", font: { size: 14 } }
        }
      }
    }
  });
}

// Add or Update Transaction
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const date = dateInput.value.trim();
  const description = descInput.value.trim();
  const category = categoryInput.value;
  const amount = parseFloat(amountInput.value.trim());
  const type = typeInput.value;

  // Validation
  if (!date || !description || !category || !amount || amount <= 0) {
    errorMsg.textContent = "⚠️ Please enter valid details for all fields.";
    return;
  }

  errorMsg.textContent = "";

  const transaction = {
    id: Date.now(),
    date,
    description,
    category,
    amount,
    type
  };

  transactions.push(transaction);
  saveAndRender();
  form.reset();
});


// Save to Local Storage & Re-render
function saveAndRender() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTable();
  calculateSummary();
  renderChart();
}


// Calculate Summary
function calculateSummary() {
  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  totalIncomeEl.textContent = `₹${totalIncome.toFixed(2)}`;
  totalExpenseEl.textContent = `₹${totalExpense.toFixed(2)}`;
  netBalanceEl.textContent = `₹${netBalance.toFixed(2)}`;
}

// Render Table
function renderTable(filter = "all") {
  tableBody.innerHTML = "";

  const filteredTransactions =
    filter === "all"
      ? transactions
      : transactions.filter(t => t.category === filter);

  filteredTransactions.forEach((t) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${t.date}</td>
      <td>${t.description}</td>
      <td>${t.category}</td>
      <td class="${t.type}">${t.type}</td>
      <td>₹${t.amount.toFixed(2)}</td>
      <td>
        <button class="edit-btn" onclick="editTransaction(${t.id})">Edit</button>
        <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Delete Transaction
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveAndRender();
}

// Edit Transaction
function editTransaction(id) {
  const transaction = transactions.find(t => t.id === id);
  if (!transaction) return;

  dateInput.value = transaction.date;
  descInput.value = transaction.description;
  categoryInput.value = transaction.category;
  amountInput.value = transaction.amount;
  typeInput.value = transaction.type;

  deleteTransaction(id); // remove old entry before updating
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Filter Transactions
filterCategory.addEventListener("change", (e) => {
  renderTable(e.target.value);
});

// Export Data
exportBtn.addEventListener("click", () => {
  const dataStr = JSON.stringify(transactions, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "expense_data.json";
  a.click();
});

// Import Data
importFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    try {
      const importedData = JSON.parse(event.target.result);
      if (Array.isArray(importedData)) {
        transactions = importedData;
        saveAndRender();
      } else {
        alert("Invalid file format!");
      }
    } catch (err) {
      alert("Error reading file!");
    }
  };
  reader.readAsText(file);
});

// Initial Render
saveAndRender();
