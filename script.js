const balance = document.getElementById("balance");
const income = document.getElementById("money-plus");
const expense = document.getElementById("money-minus");
const list = document.getElementById("list");
const form = document.getElementById("form");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const dateInput = document.getElementById("date");
const monthFilter = document.getElementById("monthFilter");
const exportBtn = document.getElementById("exportBtn");

const ctx = document.getElementById("expenseChart").getContext("2d");

// Load saved data
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Chart
let expenseChart = new Chart(ctx, {
  type: "pie",
  data: {
    labels: [],
    datasets: [
      {
        label: "Expenses by Category",
        data: [],
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4CAF50",
          "#FF9F40",
        ],
        borderWidth: 1,
      },
    ],
  },
  options: { responsive: true },
});

// Generate ID
function generateID() {
  return Math.floor(Math.random() * 100000000);
}

// Add transaction
function addTransaction(e) {
  e.preventDefault();

  if (
    text.value.trim() === "" ||
    amount.value.trim() === "" ||
    category.value === "" ||
    dateInput.value === ""
  ) {
    alert("Please enter all fields");
    return;
  }

  const transaction = {
    id: generateID(),
    text: text.value,
    amount: +amount.value,
    category: category.value,
    date: dateInput.value,
  };

  transactions.push(transaction);
  updateLocalStorage();
  init();

  text.value = "";
  amount.value = "";
  category.value = "";
  dateInput.value = "";
}

// Filter by month
function getFilteredTransactions() {
  if (!monthFilter.value) return transactions;
  const [year, month] = monthFilter.value.split("-");
  return transactions.filter((t) => {
    const tDate = new Date(t.date);
    return (
      tDate.getFullYear().toString() === year &&
      (tDate.getMonth() + 1).toString().padStart(2, "0") === month
    );
  });
}

// Update values
function updateValues() {
  const filteredTransactions = getFilteredTransactions();
  const amounts = filteredTransactions.map((t) => t.amount);

  const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
  const incomeTotal = amounts
    .filter((item) => item > 0)
    .reduce((acc, item) => acc + item, 0)
    .toFixed(2);
  const expenseTotal = (
    amounts.filter((item) => item < 0).reduce((acc, item) => acc + item, 0) * -1
  ).toFixed(2);

  balance.innerText = `$${total}`;
  income.innerText = `+$${incomeTotal}`;
  expense.innerText = `-$${expenseTotal}`;

  updateChart(filteredTransactions);
}

// Update chart
function updateChart(filteredTransactions) {
  const categories = {};
  filteredTransactions.forEach((t) => {
    if (t.amount < 0) {
      categories[t.category] =
        (categories[t.category] || 0) + Math.abs(t.amount);
    }
  });

  expenseChart.data.labels = Object.keys(categories);
  expenseChart.data.datasets[0].data = Object.values(categories);
  expenseChart.update();
}

// Add transaction to DOM
function addTransactionDOM(transaction) {
  const sign = transaction.amount < 0 ? "-" : "+";
  const item = document.createElement("li");
  item.classList.add(transaction.amount < 0 ? "minus" : "plus");
  item.innerHTML = `
    ${transaction.text} (${transaction.category}) 
    <span>${sign}$${Math.abs(transaction.amount)}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
  `;
  list.appendChild(item);
}

// Remove transaction
function removeTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  updateLocalStorage();
  init();
}

// Update localStorage
function updateLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Init app
function init() {
  list.innerHTML = "";
  const filteredTransactions = getFilteredTransactions();
  filteredTransactions.forEach(addTransactionDOM);
  updateValues();
}

// Export to CSV
function exportToCSV() {
  const filteredTransactions = getFilteredTransactions();

  if (filteredTransactions.length === 0) {
    alert("No data available to export.");
    return;
  }

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Description,Amount,Category,Date\n";

  filteredTransactions.forEach((t) => {
    csvContent += `${t.text},${t.amount},${t.category},${t.date}\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);

  const fileName = monthFilter.value
    ? `expenses-${monthFilter.value}.csv`
    : "expenses-all.csv";

  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

form.addEventListener("submit", addTransaction);
monthFilter.addEventListener("input", init);
exportBtn.addEventListener("click", exportToCSV);

// Start
init();
