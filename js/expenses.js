/* ==========================================================================
   expenses.js — Expense CRUD (items.html) & Dashboard Summaries (dashboard.html)
   Uses safe DOM creation (createElement + textContent) for all user-typed data.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const currentUser = getCurrentUser();
    const loginRequiredCard = document.getElementById("login-required-card");
    const authOnlySections = document.getElementsByClassName("auth-only");

    // Auth guard: hide private sections when logged out
    if (!currentUser) {
        if (loginRequiredCard) {
            loginRequiredCard.classList.remove("hidden");
        }
        for (let i = 0; i < authOnlySections.length; i++) {
            authOnlySections[i].classList.add("hidden");
        }
        return;
    }

    // Shared helper: get only the logged-in user's expenses
    function getUserExpenses() {
        const allExpenses = getFromStorage(STORAGE_KEYS.EXPENSES);
        return allExpenses.filter((item) => item.userId === currentUser.id);
    }

    // Detect which page is currently open
    if (document.getElementById("expense-form")) {
        initExpenseManager(currentUser, getUserExpenses);
    }

    if (document.getElementById("dashboard-section")) {
        initDashboard(getUserExpenses);
    }
});

/* ==========================================================================
   PART 1: Expense CRUD, Search, Filter & Counter (items.html)
   ========================================================================== */
function initExpenseManager(currentUser, getUserExpenses) {
    const expenseForm = document.getElementById("expense-form");
    const formCard = document.getElementById("expense-form-card");
    const formHeading = document.getElementById("form-heading");
    const submitBtn = document.getElementById("expense-submit-btn");
    const messageBox = document.getElementById("expense-message");

    const titleInput = document.getElementById("expense-title");
    const amountInput = document.getElementById("expense-amount");
    const categoryInput = document.getElementById("expense-category");
    const dateInput = document.getElementById("expense-date");
    const paymentInput = document.getElementById("expense-payment");
    const noteInput = document.getElementById("expense-note");

    const searchInput = document.getElementById("search-input");
    const filterCategory = document.getElementById("filter-category");
    const filterMonth = document.getElementById("filter-month");
    const clearFiltersBtn = document.getElementById("clear-filters-btn");
    const recordCounter = document.getElementById("record-counter");
    const tableBody = document.getElementById("expense-table-body");

    let editingId = null;

    // Default date to today for convenience
    dateInput.value = new Date().toISOString().slice(0, 10);

    function showStatus(text, type) {
        messageBox.className = `alert alert-${type}`;
        messageBox.innerText = text;
    }

    function resetEditMode() {
        editingId = null;
        formHeading.textContent = "Add New Expense";
        submitBtn.textContent = "Add Expense";
        formCard.classList.remove("editing-mode");
    }

    // Populate month dropdown dynamically using map()
    function populateMonthFilter(expenses) {
        const currentSelected = filterMonth.value;
        const uniqueMonths = [];

        expenses.map((item) => item.date.slice(0, 7)).forEach((month) => {
            if (month && !uniqueMonths.includes(month)) {
                uniqueMonths.push(month);
            }
        });

        uniqueMonths.sort().reverse();

        filterMonth.innerHTML = "";
        const allOption = document.createElement("option");
        allOption.value = "All";
        allOption.textContent = "All Months";
        filterMonth.appendChild(allOption);

        uniqueMonths.forEach((month) => {
            const option = document.createElement("option");
            option.value = month;
            option.textContent = month;
            filterMonth.appendChild(option);
        });

        if (uniqueMonths.includes(currentSelected)) {
            filterMonth.value = currentSelected;
        }
    }

    // Create one safe table row using createElement + textContent
    function createExpenseRow(expense) {
        const row = document.createElement("tr");
        row.dataset.id = String(expense.id);

        const dateCell = document.createElement("td");
        dateCell.textContent = expense.date;

        const titleCell = document.createElement("td");
        titleCell.textContent = expense.title;

        const categoryCell = document.createElement("td");
        const catBadge = document.createElement("span");
        catBadge.className = `cat-badge cat-${expense.category.toLowerCase()}`;
        catBadge.textContent = expense.category;
        categoryCell.appendChild(catBadge);

        const paymentCell = document.createElement("td");
        paymentCell.textContent = expense.paymentMethod;

        const amountCell = document.createElement("td");
        amountCell.className = "amount-cell";
        amountCell.textContent = formatNPR(expense.amount);

        const actionsCell = document.createElement("td");
        actionsCell.className = "actions-cell";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-secondary btn-small edit-btn";
        editBtn.dataset.id = String(expense.id);
        editBtn.textContent = "Edit";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn-danger btn-small delete-btn";
        deleteBtn.dataset.id = String(expense.id);
        deleteBtn.textContent = "Delete";

        actionsCell.appendChild(editBtn);
        actionsCell.appendChild(deleteBtn);

        row.appendChild(dateCell);
        row.appendChild(titleCell);
        row.appendChild(categoryCell);
        row.appendChild(paymentCell);
        row.appendChild(amountCell);
        row.appendChild(actionsCell);

        return row;
    }

    // Render filtered table and update dynamic counter with textContent
    function renderTable() {
        const userExpenses = getUserExpenses();
        populateMonthFilter(userExpenses);

        const searchTerm = searchInput.value.trim().toLowerCase();
        const selectedCategory = filterCategory.value;
        const selectedMonth = filterMonth.value;

        const filtered = userExpenses.filter((item) => {
            const matchesSearch =
                item.title.toLowerCase().includes(searchTerm) ||
                (item.note && item.note.toLowerCase().includes(searchTerm));
            const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
            const matchesMonth = selectedMonth === "All" || item.date.startsWith(selectedMonth);
            return matchesSearch && matchesCategory && matchesMonth;
        });

        // Sort newest date first
        filtered.sort((a, b) => (b.date.localeCompare(a.date) || b.id - a.id));

        tableBody.innerHTML = "";

        if (filtered.length === 0) {
            tableBody.innerHTML = '<tr class="empty-row"><td colspan="6">No matching expenses found.</td></tr>';
        } else {
            filtered.forEach((expense) => {
                tableBody.appendChild(createExpenseRow(expense));
            });
        }

        // Dynamic counter updated using textContent
        if (filtered.length === userExpenses.length) {
            recordCounter.textContent = `Total Expenses Saved: ${userExpenses.length}`;
        } else {
            recordCounter.textContent = `Showing ${filtered.length} of ${userExpenses.length} saved expenses`;
        }
    }

    // Create or Update Expense on submit
    expenseForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const title = titleInput.value.trim();
        const amount = Number(amountInput.value);
        const category = categoryInput.value;
        const date = dateInput.value;
        const paymentMethod = paymentInput.value;
        const note = noteInput.value.trim();

        if (title.length < 2) {
            showStatus("Expense title must be at least 2 characters.", "error");
            return;
        }

        if (isNaN(amount) || amount <= 0 || amount > 10000000) {
            showStatus("Please enter a valid amount between 1 and 10,000,000 NPR.", "error");
            return;
        }

        if (!category || !date) {
            showStatus("Please select both a category and a date.", "error");
            return;
        }

        const allExpenses = getFromStorage(STORAGE_KEYS.EXPENSES);

        if (editingId !== null) {
            // Update existing record
            for (let i = 0; i < allExpenses.length; i++) {
                if (allExpenses[i].id === editingId && allExpenses[i].userId === currentUser.id) {
                    allExpenses[i].title = title;
                    allExpenses[i].amount = amount;
                    allExpenses[i].category = category;
                    allExpenses[i].date = date;
                    allExpenses[i].paymentMethod = paymentMethod;
                    allExpenses[i].note = note;
                    break;
                }
            }
            saveToStorage(STORAGE_KEYS.EXPENSES, allExpenses);
            showStatus("Expense updated successfully!", "success");
            resetEditMode();
        } else {
            // Create new record
            const newExpense = {
                id: Date.now(),
                userId: currentUser.id,
                title: title,
                amount: amount,
                category: category,
                date: date,
                paymentMethod: paymentMethod,
                note: note
            };
            allExpenses.push(newExpense);
            saveToStorage(STORAGE_KEYS.EXPENSES, allExpenses);
            showStatus("Expense added successfully!", "success");
        }

        expenseForm.reset();
        dateInput.value = new Date().toISOString().slice(0, 10);
        renderTable();
    });

    // Ensure resetting the form also cancels edit mode
    expenseForm.addEventListener("reset", () => {
        resetEditMode();
        setTimeout(() => {
            dateInput.value = new Date().toISOString().slice(0, 10);
        }, 0);
    });

    // Event delegation on tbody using e.target for Edit & Delete buttons
    tableBody.addEventListener("click", (e) => {
        const target = e.target;
        const recordId = Number(target.dataset.id);

        if (target.classList.contains("edit-btn")) {
            const userExpenses = getUserExpenses();
            const itemToEdit = userExpenses.filter((item) => item.id === recordId)[0];

            if (itemToEdit) {
                titleInput.value = itemToEdit.title;
                amountInput.value = itemToEdit.amount;
                categoryInput.value = itemToEdit.category;
                dateInput.value = itemToEdit.date;
                paymentInput.value = itemToEdit.paymentMethod;
                noteInput.value = itemToEdit.note || "";

                editingId = itemToEdit.id;
                formHeading.textContent = "Edit Expense";
                submitBtn.textContent = "Update Expense";
                formCard.classList.add("editing-mode");
                showStatus("Editing selected expense. Update the fields and click Update Expense.", "info");
                formCard.scrollIntoView({ behavior: "smooth" });
            }
        } else if (target.classList.contains("delete-btn")) {
            const confirmed = confirm("Are you sure you want to delete this expense?");
            if (!confirmed) {
                return;
            }

            const rowElement = target.parentElement.parentElement;
            rowElement.remove();

            const allExpenses = getFromStorage(STORAGE_KEYS.EXPENSES);
            const remaining = allExpenses.filter(
                (item) => !(item.id === recordId && item.userId === currentUser.id)
            );
            saveToStorage(STORAGE_KEYS.EXPENSES, remaining);

            if (editingId === recordId) {
                expenseForm.reset();
            }

            showStatus("Expense deleted.", "success");
            renderTable();
        }
    });

    // Live search and filters
    searchInput.addEventListener("input", renderTable);
    filterCategory.addEventListener("change", renderTable);
    filterMonth.addEventListener("change", renderTable);

    clearFiltersBtn.addEventListener("click", () => {
        searchInput.value = "";
        filterCategory.value = "All";
        filterMonth.value = "All";
        renderTable();
    });

    // Initial render
    renderTable();
}

/* ==========================================================================
   PART 2: 4-Card Dashboard, Category Bars, Monthly Summary (dashboard.html)
   ========================================================================== */
function initDashboard(getUserExpenses) {
    const expenses = getUserExpenses();

    const totalEl = document.getElementById("stat-total-expenses");
    const monthEl = document.getElementById("stat-month-expenses");
    const countEl = document.getElementById("stat-total-transactions");
    const topCategoryEl = document.getElementById("stat-top-category");

    const barsContainer = document.getElementById("category-bars-container");
    const recentList = document.getElementById("recent-expenses-list");
    const monthlyBody = document.getElementById("monthly-summary-body");
    const historyBody = document.getElementById("dashboard-history-body");
    const recordCounter = document.getElementById("record-counter");

    // 1. Calculate Total Expenses & This Month's Expenses
    const currentMonth = new Date().toISOString().slice(0, 7);
    let totalExpenses = 0;
    let thisMonthTotal = 0;
    const categoryTotals = {};
    const monthlyTotals = {};

    expenses.forEach((item) => {
        const amount = Number(item.amount);
        totalExpenses += amount;

        if (item.date.startsWith(currentMonth)) {
            thisMonthTotal += amount;
        }

        // Group by category
        if (!categoryTotals[item.category]) {
            categoryTotals[item.category] = 0;
        }
        categoryTotals[item.category] += amount;

        // Group by month (YYYY-MM)
        const monthKey = item.date.slice(0, 7);
        if (!monthlyTotals[monthKey]) {
            monthlyTotals[monthKey] = { count: 0, total: 0 };
        }
        monthlyTotals[monthKey].count += 1;
        monthlyTotals[monthKey].total += amount;
    });

    // 2. Find Highest Spending Category
    let topCategory = "None yet";
    let topAmount = 0;
    const categoryNames = Object.keys(categoryTotals);

    for (let i = 0; i < categoryNames.length; i++) {
        const name = categoryNames[i];
        if (categoryTotals[name] > topAmount) {
            topAmount = categoryTotals[name];
            topCategory = name;
        }
    }

    // Update the 4 summary cards using textContent
    totalEl.textContent = formatNPR(totalExpenses);
    monthEl.textContent = formatNPR(thisMonthTotal);
    countEl.textContent = String(expenses.length);
    topCategoryEl.textContent = topAmount > 0 ? `${topCategory} (${formatNPR(topAmount)})` : "None yet";

    // 3. Render Category-Wise Spending Bars safely
    barsContainer.innerHTML = "";
    if (totalExpenses === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "note-text";
        emptyMsg.textContent = "No expenses recorded yet. Add an expense to see category breakdown.";
        barsContainer.appendChild(emptyMsg);
    } else {
        const categorySummary = categoryNames
            .map((name) => ({
                name: name,
                amount: categoryTotals[name],
                percent: (categoryTotals[name] / totalExpenses) * 100
            }))
            .sort((a, b) => b.amount - a.amount);

        categorySummary.forEach((cat) => {
            const itemDiv = document.createElement("div");
            itemDiv.className = "category-bar-item";

            const labelDiv = document.createElement("div");
            labelDiv.className = "category-bar-label";

            const nameSpan = document.createElement("span");
            nameSpan.textContent = cat.name;

            const valueSpan = document.createElement("span");
            valueSpan.textContent = `${formatNPR(cat.amount)} (${cat.percent.toFixed(1)}%)`;

            labelDiv.appendChild(nameSpan);
            labelDiv.appendChild(valueSpan);

            const trackDiv = document.createElement("div");
            trackDiv.className = "bar-track";

            const fillDiv = document.createElement("div");
            fillDiv.className = `bar-fill bar-${cat.name.toLowerCase()}`;
            fillDiv.style.width = `${cat.percent.toFixed(1)}%`;

            trackDiv.appendChild(fillDiv);
            itemDiv.appendChild(labelDiv);
            itemDiv.appendChild(trackDiv);
            barsContainer.appendChild(itemDiv);
        });
    }

    // 4. Render Recent 5 Expenses safely
    const sortedExpenses = expenses.slice().sort((a, b) => (b.date.localeCompare(a.date) || b.id - a.id));
    const recentFive = sortedExpenses.slice(0, 5);

    recentList.innerHTML = "";
    if (recentFive.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "note-text";
        emptyLi.textContent = "No recent expenses yet.";
        recentList.appendChild(emptyLi);
    } else {
        recentFive.forEach((item) => {
            const li = document.createElement("li");

            const leftDiv = document.createElement("div");
            leftDiv.className = "recent-info";

            const titleSpan = document.createElement("span");
            titleSpan.className = "recent-title";
            titleSpan.textContent = item.title;

            const metaDiv = document.createElement("div");
            metaDiv.className = "recent-meta";

            const badge = document.createElement("span");
            badge.className = `cat-badge cat-${item.category.toLowerCase()}`;
            badge.textContent = item.category;

            const detailsSpan = document.createElement("span");
            detailsSpan.textContent = `${item.date} • ${item.paymentMethod}`;

            metaDiv.appendChild(badge);
            metaDiv.appendChild(detailsSpan);
            leftDiv.appendChild(titleSpan);
            leftDiv.appendChild(metaDiv);

            const rightSpan = document.createElement("strong");
            rightSpan.className = "amount-cell";
            rightSpan.textContent = formatNPR(item.amount);

            li.appendChild(leftDiv);
            li.appendChild(rightSpan);
            recentList.appendChild(li);
        });
    }

    // 5. Render Monthly Summary Table safely
    const sortedMonths = Object.keys(monthlyTotals).sort().reverse();
    monthlyBody.innerHTML = "";

    if (sortedMonths.length === 0) {
        monthlyBody.innerHTML = '<tr class="empty-row"><td colspan="3">No monthly data available yet.</td></tr>';
    } else {
        sortedMonths.forEach((monthKey) => {
            const row = document.createElement("tr");

            const monthCell = document.createElement("td");
            monthCell.textContent = monthKey;

            const countCell = document.createElement("td");
            countCell.textContent = String(monthlyTotals[monthKey].count);

            const totalCell = document.createElement("td");
            totalCell.className = "amount-cell";
            totalCell.textContent = formatNPR(monthlyTotals[monthKey].total);

            row.appendChild(monthCell);
            row.appendChild(countCell);
            row.appendChild(totalCell);
            monthlyBody.appendChild(row);
        });
    }

    // 6. Render Expense History Table safely
    historyBody.innerHTML = "";
    if (sortedExpenses.length === 0) {
        historyBody.innerHTML = '<tr class="empty-row"><td colspan="5">No expenses recorded yet.</td></tr>';
    } else {
        sortedExpenses.forEach((item) => {
            const row = document.createElement("tr");

            const dateCell = document.createElement("td");
            dateCell.textContent = item.date;

            const titleCell = document.createElement("td");
            titleCell.textContent = item.title;

            const categoryCell = document.createElement("td");
            const catBadge = document.createElement("span");
            catBadge.className = `cat-badge cat-${item.category.toLowerCase()}`;
            catBadge.textContent = item.category;
            categoryCell.appendChild(catBadge);

            const paymentCell = document.createElement("td");
            paymentCell.textContent = item.paymentMethod;

            const amountCell = document.createElement("td");
            amountCell.className = "amount-cell";
            amountCell.textContent = formatNPR(item.amount);

            row.appendChild(dateCell);
            row.appendChild(titleCell);
            row.appendChild(categoryCell);
            row.appendChild(paymentCell);
            row.appendChild(amountCell);
            historyBody.appendChild(row);
        });
    }

    // Confirm rendered row count using getElementsByTagName
    const renderedRows = historyBody.getElementsByTagName("tr").length;
    if (sortedExpenses.length > 0) {
        recordCounter.textContent = `Total Expenses Saved: ${renderedRows}`;
    } else {
        recordCounter.textContent = "Total Expenses Saved: 0";
    }
}
