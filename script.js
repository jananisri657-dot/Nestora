
// ==========================================
// NeSTORA - SMART FAMILY BUDGET SYSTEM
// ==========================================

// Account data is stored separately for each User ID.
// This is a frontend demonstration, not secure
// production authentication.

let currentUser = null;
let appData = null;

const STORAGE_KEY = "nestora_accounts";

function getAccounts() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
}

function saveAccounts() {
  const accounts = getAccounts();
  accounts[currentUser] = appData;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

// ==========================================
// 1. REGISTRATION AND LOGIN
// ==========================================

function showRegister() {
  document.getElementById("loginForm").classList.add("hidden");
  document.getElementById("registerForm").classList.remove("hidden");
}

function showLogin() {
  document.getElementById("registerForm").classList.add("hidden");
  document.getElementById("loginForm").classList.remove("hidden");
}

function register() {
  const name = document.getElementById("regName").value.trim();
  const id = document.getElementById("regId").value.trim();
  const password = document.getElementById("regPassword").value;

  if (!name || !id || !password) {
    alert("Please complete all registration fields.");
    return;
  }

  const accounts = getAccounts();

  if (accounts[id]) {
    alert("This User ID already exists.");
    return;
  }

  accounts[id] = {
    password: password,
    name: name,
    family: [name],
    incomes: [],
    expenses: [],
    emergency: {
      amount: 0,
      target: 0
    }
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));

  alert("Account created successfully! Please login.");

  document.getElementById("regName").value = "";
  document.getElementById("regId").value = "";
  document.getElementById("regPassword").value = "";

  showLogin();
}

function login() {
  const id = document.getElementById("loginId").value.trim();
  const password = document.getElementById("loginPassword").value;

  const accounts = getAccounts();
  const account = accounts[id];

  if (!account || account.password !== password) {
    alert("Invalid User ID or Password.");
    return;
  }

  currentUser = id;
  appData = account;

  // Support accounts created by earlier versions
  appData.family ||= [appData.name];
  appData.incomes ||= [];
  appData.expenses ||= [];
  appData.emergency ||= { amount: 0, target: 0 };

  document.getElementById("authPage").classList.add("hidden");
  document.getElementById("appPage").classList.remove("hidden");

  document.getElementById("welcomeUser").textContent =
    "Welcome, " + appData.name;

  saveAccounts();
  updateDashboard();
  updateMemberOptions();
  renderFamily();
  showPage("home");
}

function logout() {
  saveAccounts();

  currentUser = null;
  appData = null;

  document.getElementById("appPage").classList.add("hidden");
  document.getElementById("authPage").classList.remove("hidden");

  document.getElementById("loginPassword").value = "";
  showLogin();
}

// ==========================================
// 2. PAGE NAVIGATION
// ==========================================

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");

  if (pageId === "home") {
    updateDashboard();
  }

  if (pageId === "family") {
    renderFamily();
  }

  if (pageId === "reports") {
    drawExpenseChart();
  }

  if (pageId === "emergency") {
    displayEmergencyFund();
  }

  if (pageId === "income" || pageId === "transaction") {
    updateMemberOptions();
  }
}

// ==========================================
// 3. ADD FAMILY MEMBERS
// ==========================================

function addFamilyMember() {
  const name = document.getElementById("familyName").value.trim();

  if (!name) {
    alert("Enter family member name.");
    return;
  }

  if (appData.family.some(
    member => member.toLowerCase() === name.toLowerCase()
  )) {
    alert("This family member already exists.");
    return;
  }

  appData.family.push(name);

  saveAccounts();
  renderFamily();
  updateMemberOptions();

  document.getElementById("familyName").value = "";
}

function renderFamily() {
  const list = document.getElementById("familyList");
  list.innerHTML = "";

  if (appData.family.length === 0) {
    list.textContent = "No family members added.";
    return;
  }

  appData.family.forEach(member => {
    const item = document.createElement("div");
    item.className = "transaction-item";

    const name = document.createElement("span");
    name.textContent = "👤 " + member;

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => removeFamilyMember(member);

    item.append(name, remove);
    list.appendChild(item);
  });
}

function removeFamilyMember(name) {
  if (name === appData.name) {
    alert("The account owner cannot be removed.");
    return;
  }

  if (!confirm("Remove " + name + " from the family?")) return;

  appData.family = appData.family.filter(
    member => member !== name
  );

  saveAccounts();
  renderFamily();
  updateMemberOptions();
}

function updateMemberOptions() {
  ["incomeMember", "expenseMember"].forEach(id => {
    const select = document.getElementById(id);
    const previous = select.value;

    select.innerHTML = "";

    appData.family.forEach(member => {
      const option = document.createElement("option");
      option.value = member;
      option.textContent = member;
      select.appendChild(option);
    });

    if (appData.family.includes(previous)) {
      select.value = previous;
    }
  });
}

// ==========================================
// 4. ADD INCOME
// ==========================================

function addIncome() {
  const source = document.getElementById("incomeSource").value.trim();
  const amount = Number(document.getElementById("incomeAmount").value);
  const member = document.getElementById("incomeMember").value;
  const date = document.getElementById("incomeDate").value;

  if (!source || !member || !date ||
      !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter valid income details.");
    return;
  }

  appData.incomes.push({
    id: crypto.randomUUID(),
    source,
    amount,
    member,
    date
  });

  saveAccounts();
  updateDashboard();

  document.getElementById("incomeSource").value = "";
  document.getElementById("incomeAmount").value = "";
  document.getElementById("incomeDate").value = "";

  alert("Income successfully added!");
}

// ==========================================
// 5. ADD EXPENSE TRANSACTION
// ==========================================

function addExpense() {
  const category = document.getElementById("expenseCategory").value;
  const description = document.getElementById("expenseDescription").value.trim();
  const member = document.getElementById("expenseMember").value;
  const amount = Number(document.getElementById("expenseAmount").value);
  const date = document.getElementById("expenseDate").value;

  if (!category || !description || !member || !date ||
      !Number.isFinite(amount) || amount <= 0) {
    alert("Please complete all expense details correctly.");
    return;
  }

  appData.expenses.push({
    id: crypto.randomUUID(),
    category,
    description,
    member,
    amount,
    date
  });

  saveAccounts();
  updateDashboard();

  document.getElementById("expenseDescription").value = "";
  document.getElementById("expenseAmount").value = "";
  document.getElementById("expenseDate").value = "";

  alert("Transaction added successfully!");
}

// ==========================================
// 6. DASHBOARD CALCULATION
// ==========================================

function totalIncome() {
  return appData.incomes.reduce(
    (sum, item) => sum + item.amount, 0
  );
}

function totalExpenses() {
  return appData.expenses.reduce(
    (sum, item) => sum + item.amount, 0
  );
}

function balance() {
  return totalIncome() - totalExpenses();
}

function money(value) {
  return "₹" + value.toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

function updateDashboard() {
  document.getElementById("homeIncome").textContent =
    money(totalIncome());

  document.getElementById("homeExpense").textContent =
    money(totalExpenses());

  document.getElementById("homeBalance").textContent =
    money(balance());

  document.getElementById("homeEmergency").textContent =
    money(appData.emergency.amount);

  const recent = document.getElementById("recentTransactions");
  recent.innerHTML = "";

  const records = [
    ...appData.incomes.map(item => ({
      ...item, type: "Income"
    })),
    ...appData.expenses.map(item => ({
      ...item, type: "Expense"
    }))
  ];

  records.sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  if (records.length === 0) {
    recent.textContent = "No transactions added yet.";
    return;
  }

  records.slice(0, 10).forEach(item => {
    const row = document.createElement("div");
    row.className = "transaction-item";

    const detail = document.createElement("span");
    detail.textContent =
      item.type + " - " +
      (item.source || item.category) +
      " - " + item.member;

    const amount = document.createElement("span");
    amount.className =
      item.type === "Income" ? "positive" : "negative";

    amount.textContent =
      (item.type === "Income" ? "+" : "-") +
      money(item.amount);

    row.append(detail, amount);
    recent.appendChild(row);
  });
}

// ==========================================
// 7. EXPENSE REPORT PIE CHART
// ==========================================

function drawExpenseChart() {
  const canvas = document.getElementById("expenseChart");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const categoryTotals = {};

  appData.expenses.forEach(item => {
    categoryTotals[item.category] =
      (categoryTotals[item.category] || 0) + item.amount;
  });

  const entries = Object.entries(categoryTotals);
  const total = totalExpenses();

  const details = document.getElementById("reportDetails");

  if (entries.length === 0 || total === 0) {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#777";
    ctx.textAlign = "center";
    ctx.fillText("No expense data available", 225, 150);

    details.textContent =
      "Add your first expense to generate a pie chart.";
    return;
  }

  const colors = [
    "#8054c5", "#ef9cbe", "#5ca6c7",
    "#e9bb62", "#69b58b", "#df7777",
    "#8e83cf", "#85b6a4", "#bb8ac7"
  ];

  let startAngle = -Math.PI / 2;

  entries.forEach(([category, amount], index) => {
    const angle = (amount / total) * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(225, 150);
    ctx.arc(225, 150, 105, startAngle, startAngle + angle);
    ctx.closePath();
    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();

    startAngle += angle;
  });

  details.innerHTML = "";

  entries.forEach(([category, amount], index) => {
    const percentage = (amount / total) * 100;

    const line = document.createElement("p");
    line.style.margin = "10px 0";

    const marker = document.createElement("span");
    marker.style.color = colors[index % colors.length];
    marker.textContent = "● ";

    const text = document.createTextNode(
      category + ": " + money(amount) +
      " (" + percentage.toFixed(1) + "%)"
    );

    line.append(marker, text);
    details.appendChild(line);
  });

  const totalLine = document.createElement("h3");
  totalLine.textContent = "Total: " + money(total);
  details.appendChild(totalLine);
}

// ==========================================
// 8. AUTOMATIC BILL SCANNING USING OCR
// ==========================================

async function scanBill() {
  const file = document.getElementById("billFile").files[0];
  const status = document.getElementById("scanStatus");

  if (!file) {
    alert("Please upload a bill image.");
    return;
  }

  if (!window.Tesseract) {
    status.textContent = "OCR library unavailable. Check your internet connection.";
    return;
  }

  try {
    status.textContent = "Scanning bill... Please wait.";

    const result = await Tesseract.recognize(
      file,
      "eng",
      {
        logger: message => {
          if (message.status === "recognizing text") {
            status.textContent =
              "Scanning: " +
              Math.round(message.progress * 100) + "%";
          }
        }
      }
    );

    const text = result.data.text;

    document.getElementById("billResult").value = text;

    // Detect likely total or amount
    const lines = text.split("\n");

    const totalLines = lines.filter(line =>
      /\b(total|grand total|amount payable|net amount|bill amount)\b/i.test(line)
    );

    const searchLines = totalLines.length ? totalLines : lines;

    const amounts = searchLines.flatMap(line => {
      const matches = line.match(/(?:₹|rs\.?|inr)?\s*\d[\d,]*(?:\.\d{1,2})?/gi);
      return (matches || []).map(value =>
        Number(value.replace(/[^\d.]/g, ""))
      );
    }).filter(value => Number.isFinite(value) && value > 0);

    if (amounts.length) {
      document.getElementById("scannedAmount").value =
        Math.max(...amounts);
    }

    status.textContent =
      "Bill scanned! Verify the extracted amount before saving.";

  } catch (error) {
    status.textContent = "Bill scanning failed. Try a clearer image.";
    console.error(error);
  }
}

function saveScannedBill() {
  const amount = Number(
    document.getElementById("scannedAmount").value
  );

  const category = document.getElementById("billCategory").value;

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Enter a valid scanned bill amount.");
    return;
  }

  appData.expenses.push({
    id: crypto.randomUUID(),
    category,
    description: "Scanned Bill",
    member: appData.name,
    amount,
    date: new Date().toISOString().slice(0, 10)
  });

  saveAccounts();
  updateDashboard();

  document.getElementById("scannedAmount").value = "";
  document.getElementById("billResult").value = "";

  alert("Scanned bill expense saved!");
}

// ==========================================
// 9. TAMIL AND ENGLISH VOICE ENTRY
// ==========================================

function startVoiceEntry() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Voice recognition is not supported in this browser. Try Chrome.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang =
    document.getElementById("voiceLanguage").value;

  recognition.continuous = false;
  recognition.interimResults = false;

  document.getElementById("voiceStatus").textContent =
    "Listening... Speak your expense.";

  recognition.onresult = event => {
    const spokenText =
      event.results[0][0].transcript;

    document.getElementById("voiceText").value =
      spokenText;

    // Extract spoken numeric amounts when recognized
    const numbers = spokenText.match(/\d[\d,]*(?:\.\d+)?/g);

    if (numbers && numbers.length) {
      const amount = Number(numbers[numbers.length - 1].replace(/,/g, ""));
      document.getElementById("voiceAmount").value = amount;
    }

    document.getElementById("voiceDescription").value =
      spokenText;

    document.getElementById("voiceStatus").textContent =
      "Voice captured. Verify the amount and description.";
  };

  recognition.onerror = event => {
    document.getElementById("voiceStatus").textContent =
      "Voice recognition error: " + event.error;
  };

  recognition.onend = () => {
    if (document.getElementById("voiceStatus").textContent ===
        "Listening... Speak your expense.") {
      document.getElementById("voiceStatus").textContent =
        "No speech detected. Try again.";
    }
  };

  recognition.start();
}

function saveVoiceExpense() {
  const description =
    document.getElementById("voiceDescription").value.trim();

  const amount =
    Number(document.getElementById("voiceAmount").value);

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    alert("Please verify your voice description and amount.");
    return;
  }

  appData.expenses.push({
    id: crypto.randomUUID(),
    category: "Other",
    description,
    member: appData.name,
    amount,
    date: new Date().toISOString().slice(0, 10)
  });

  saveAccounts();
  updateDashboard();

  document.getElementById("voiceText").value = "";
  document.getElementById("voiceAmount").value = "";
  document.getElementById("voiceDescription").value = "";

  alert("Voice expense saved successfully!");
}

// ==========================================
// 10. EMERGENCY FUND
// ==========================================

function saveEmergencyFund() {
  const amount = Number(
    document.getElementById("emergencyAmount").value
  );

  const target = Number(
    document.getElementById("emergencyTarget").value
  );

  if (!Number.isFinite(amount) || amount < 0 ||
      !Number.isFinite(target) || target <= 0) {
    alert("Enter valid emergency savings and target amounts.");
    return;
  }

  appData.emergency = { amount, target };

  saveAccounts();
  displayEmergencyFund();
  updateDashboard();

  alert("Emergency fund updated!");
}

function displayEmergencyFund() {
  const { amount, target } = appData.emergency;

  document.getElementById("emergencyAmount").value =
    amount || "";

  document.getElementById("emergencyTarget").value =
    target || "";

  if (!target) {
    document.getElementById("emergencyProgress").textContent =
      "Enter a savings target to calculate your progress.";

    document.getElementById("progressBar").style.width = "0%";
    return;
  }

  const percentage = Math.min((amount / target) * 100, 100);

  document.getElementById("emergencyProgress").textContent =
    percentage.toFixed(1) + "% of your emergency savings target completed.";

  document.getElementById("progressBar").style.width =
    percentage + "%";
}

// ==========================================
// 11. SMART AI-STYLE SUGGESTIONS
// ==========================================

function generateSuggestions() {
  const result = document.getElementById("suggestionResults");
  result.innerHTML = "";

  const income = totalIncome();
  const expense = totalExpenses();

  if (income === 0 && expense === 0) {
    result.textContent =
      "Please add income and expense details before generating suggestions.";
    return;
  }

  const suggestions = [];

  if (income === 0) {
    suggestions.push(
      "No income has been recorded. Add family income to calculate your financial position."
    );
  } else if (expense > income) {
    suggestions.push(
      "Your expenses exceed your recorded income by " +
      money(expense - income) +
      ". Review spending and identify areas to reduce."
    );
  } else if (expense > income * 0.8) {
    suggestions.push(
      "You have spent more than 80% of your recorded income. Consider reducing non-essential expenses."
    );
  } else {
    suggestions.push(
      "Your recorded expenses are below 80% of income. Continue monitoring and building savings."
    );
  }

  const categories = {};

  appData.expenses.forEach(item => {
    categories[item.category] =
      (categories[item.category] || 0) + item.amount;
  });

  const highest = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])[0];

  if (highest) {
    suggestions.push(
      highest[0] + " is your highest recorded expense category at " +
      money(highest[1]) +
      ". Review whether this spending can be optimized."
    );
  }

  if (appData.emergency.target > 0) {
    const progress =
      appData.emergency.amount / appData.emergency.target * 100;

    if (progress < 50) {
      suggestions.push(
        "Your emergency fund is below 50% of its target. Consider gradually increasing savings."
      );
    } else {
      suggestions.push(
        "Your emergency fund has reached " +
        progress.toFixed(1) + "% of its target."
      );
    }
  } else {
    suggestions.push(
      "Set an emergency savings target to monitor your financial protection."
    );
  }

  suggestions.forEach(message => {
    const card = document.createElement("div");
    card.className = "result-card";
    card.textContent = "💡 " + message;
    result.appendChild(card);
  });
}

// ==========================================
// 12. FAMILY-SPECIFIC FINANCIAL PREDICTION
// ==========================================

function predictExpenses() {
  const result = document.getElementById("predictionResults");
  result.innerHTML = "";

  if (appData.expenses.length === 0) {
    result.textContent =
      "Prediction unavailable. First enter actual family expenses.";
    return;
  }

  // Group actual recorded expenses by month
  const monthly = {};

  appData.expenses.forEach(item => {
    const month = item.date.slice(0, 7);

    monthly[month] =
      (monthly[month] || 0) + item.amount;
  });

  const months = Object.keys(monthly).sort();

  if (months.length < 2) {
    result.textContent =
      "At least two different months of actual expense records are needed for this estimate.";
    return;
  }

  const average = months.reduce(
    (sum, month) => sum + monthly[month], 0
  ) / months.length;

  const overall = document.createElement("div");
  overall.className = "result-card";
  overall.textContent =
    "Estimated next-month family expenses: " +
    money(average) +
    ". Based on " + months.length +
    " months of recorded spending.";

  result.appendChild(overall);

  // Individual family member analysis
  appData.family.forEach(member => {
    const memberRecords = appData.expenses.filter(
      item => item.member === member
    );

    if (!memberRecords.length) return;

    const memberMonths = {};

    memberRecords.forEach(item => {
      const month = item.date.slice(0, 7);

      memberMonths[month] =
        (memberMonths[month] || 0) + item.amount;
    });

    const memberMonthValues = Object.values(memberMonths);

    const memberAverage =
      memberMonthValues.reduce((sum, value) => sum + value, 0) /
      memberMonthValues.length;

    const card = document.createElement("div");
    card.className = "result-card";

    card.textContent =
      member + ": Estimated monthly expenses " +
      money(memberAverage) +
      " (based on " + memberMonthValues.length +
      " recorded month(s)).";

    result.appendChild(card);
  });

  const note = document.createElement("p");
  note.textContent =
    "This is a historical-average estimate, not a guaranteed future expense. It does not automatically include unrecorded festival, medical or travel costs.";

  result.appendChild(note);
}

// ==========================================
// 13. EXPLAINABLE EXPENSE ALERTS
// ==========================================

function generateAlerts() {
  const result = document.getElementById("alertResults");
  result.innerHTML = "";

  const income = totalIncome();
  const expense = totalExpenses();

  const alerts = [];

  if (income === 0 && expense === 0) {
    result.textContent =
      "No recorded financial data is available to check alerts.";
    return;
  }

  if (income > 0 && expense > income) {
    alerts.push({
      title: "Income exceeded",
      reason: "Your recorded expenses are greater than your total income.",
      value: "Excess: " + money(expense - income)
    });
  } else if (income > 0 && expense >= income * 0.8) {
    alerts.push({
      title: "High expense usage",
      reason: "Your expenses have reached at least 80% of your recorded income.",
      value: "Used: " + (expense / income * 100).toFixed(1) + "%"
    });
  }

  const categories = {};

  appData.expenses.forEach(item => {
    categories[item.category] =
      (categories[item.category] || 0) + item.amount;
  });

  const highest = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])[0];

  if (highest && expense > 0) {
    const share = highest[1] / expense * 100;

    if (share >= 40) {
      alerts.push({
        title: "High category concentration",
        reason: highest[0] +
          " accounts for at least 40% of all recorded expenses.",
        value: "Category share: " + share.toFixed(1) + "%"
      });
    }
  }

  if (appData.emergency.target > 0 &&
      appData.emergency.amount < appData.emergency.target * 0.25) {
    alerts.push({
      title: "Emergency savings below target",
      reason: "Your current emergency fund is below 25% of its target.",
      value: "Current savings: " + money(appData.emergency.amount)
    });
  }

  if (alerts.length === 0) {
    const card = document.createElement("div");
    card.className = "result-card";
    card.textContent =
      "No threshold-based expense alerts were triggered by your recorded data.";
    result.appendChild(card);
    return;
  }

  alerts.forEach(alert => {
    const card = document.createElement("div");
    card.className = "result-card";

    const title = document.createElement("h3");
    title.textContent = "⚠ " + alert.title;

    const reason = document.createElement("p");
    reason.textContent = "Why: " + alert.reason;

    const value = document.createElement("p");
    value.textContent = alert.value;

    card.append(title, reason, value);
    result.appendChild(card);
  });
}
