const calculators = [
  ["profit-margin.html", "Profit Margin"],
  ["markup.html", "Markup"],
  ["discount.html", "Discount"],
  ["sales-target.html", "Sales Target"],
  ["break-even.html", "Break-Even"],
  ["epf-salary.html", "EPF Salary"],
  ["loan.html", "Monthly Loan"],
  ["car-loan.html", "Car Loan"],
  ["rental-yield.html", "Rental Yield"],
  ["sst.html", "SST"]
];

const money = (value) => `RM ${Number(value || 0).toLocaleString("en-MY", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;

const percent = (value) => `${Number(value || 0).toFixed(2)}%`;
const number = (value) => Number(value || 0);

function getValue(card, id) {
  const input = card.querySelector(`#${id}`);
  return input && input.value !== "" ? Number(input.value) : 0;
}

function showError(card, message) {
  card.querySelector(".error-message").textContent = message;
  card.querySelector(".results").innerHTML = "";
}

function showResults(card, rows) {
  card.querySelector(".error-message").textContent = "";
  card.querySelector(".results").innerHTML = rows
    .map(([label, value]) => `<div class="result-row"><span>${label}</span><strong>${value}</strong></div>`)
    .join("");
}

function calculateMonthlyLoan(principal, annualRate, years) {
  const months = years * 12;
  if (annualRate === 0) {
    return principal / months;
  }
  const monthlyRate = annualRate / 100 / 12;
  return principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
}

const actions = {
  "profit-margin": (card) => {
    const sellingPrice = getValue(card, "sellingPrice");
    const costPrice = getValue(card, "costPrice");
    const quantity = getValue(card, "quantity");
    if (sellingPrice <= 0 || costPrice < 0 || quantity <= 0) return showError(card, "Please enter a valid selling price, cost price and quantity.");
    const totalSales = sellingPrice * quantity;
    const totalCost = costPrice * quantity;
    const grossProfit = totalSales - totalCost;
    const margin = totalSales ? grossProfit / totalSales * 100 : 0;
    const markup = totalCost ? grossProfit / totalCost * 100 : 0;
    showResults(card, [
      ["Total sales", money(totalSales)],
      ["Total cost", money(totalCost)],
      ["Gross profit", money(grossProfit)],
      ["Profit margin", percent(margin)],
      ["Markup", percent(markup)]
    ]);
  },
  "markup": (card) => {
    const cost = getValue(card, "markupCost");
    const markupRate = getValue(card, "markupPercent");
    if (cost <= 0 || markupRate < 0) return showError(card, "Please enter a valid cost price and markup percentage.");
    const profit = cost * markupRate / 100;
    showResults(card, [["Selling price", money(cost + profit)], ["Profit", money(profit)]]);
  },
  "discount": (card) => {
    const price = getValue(card, "originalPrice");
    const discountRate = getValue(card, "discountPercent");
    if (price <= 0 || discountRate < 0 || discountRate > 100) return showError(card, "Please enter a valid price and discount between 0% and 100%.");
    const discount = price * discountRate / 100;
    showResults(card, [["Discount amount", money(discount)], ["Final price", money(price - discount)]]);
  },
  "sales-target": (card) => {
    const target = getValue(card, "targetProfit");
    const profitPerUnit = getValue(card, "profitPerUnit");
    if (target <= 0 || profitPerUnit <= 0) return showError(card, "Please enter a valid target profit and profit per unit.");
    showResults(card, [["Units needed to sell", Math.ceil(target / profitPerUnit).toLocaleString("en-MY")]]);
  },
  "break-even": (card) => {
    const fixedCost = getValue(card, "fixedCost");
    const sellingPrice = getValue(card, "unitSellingPrice");
    const unitCost = getValue(card, "unitCost");
    const contribution = sellingPrice - unitCost;
    if (fixedCost < 0 || sellingPrice <= 0 || unitCost < 0 || contribution <= 0) return showError(card, "Selling price must be higher than cost per unit.");
    const units = Math.ceil(fixedCost / contribution);
    showResults(card, [["Break-even units", units.toLocaleString("en-MY")], ["Break-even sales amount", money(units * sellingPrice)]]);
  },
  "epf-salary": (card) => {
    const salary = getValue(card, "basicSalary");
    const employeeRate = getValue(card, "employeeEpf");
    const employerRate = getValue(card, "employerEpf");
    if (salary <= 0 || employeeRate < 0 || employerRate < 0) return showError(card, "Please enter a valid salary and EPF percentages.");
    const employee = salary * employeeRate / 100;
    const employer = salary * employerRate / 100;
    showResults(card, [
      ["Employee EPF amount", money(employee)],
      ["Employer EPF amount", money(employer)],
      ["Estimated take-home salary", money(salary - employee)],
      ["Estimated employer salary cost", money(salary + employer)]
    ]);
  },
  "loan": (card) => {
    const principal = getValue(card, "loanAmount");
    const rate = getValue(card, "loanRate");
    const years = getValue(card, "loanYears");
    if (principal <= 0 || rate < 0 || years <= 0) return showError(card, "Please enter a valid loan amount, rate and period.");
    const monthly = calculateMonthlyLoan(principal, rate, years);
    const total = monthly * years * 12;
    showResults(card, [["Estimated monthly repayment", money(monthly)], ["Total repayment", money(total)], ["Total interest", money(total - principal)]]);
  },
  "car-loan": (card) => {
    const carPrice = getValue(card, "carPrice");
    const downPayment = getValue(card, "downPayment");
    const rate = getValue(card, "carRate");
    const years = getValue(card, "carYears");
    if (carPrice <= 0 || downPayment < 0 || downPayment >= carPrice || rate < 0 || years <= 0) return showError(card, "Please enter valid car loan details. Down payment must be lower than car price.");
    const loanAmount = carPrice - downPayment;
    const interest = loanAmount * rate / 100 * years;
    const total = loanAmount + interest;
    showResults(card, [["Loan amount", money(loanAmount)], ["Estimated monthly repayment", money(total / (years * 12))], ["Total repayment", money(total)], ["Total interest", money(interest)]]);
  },
  "rental-yield": (card) => {
    const propertyPrice = getValue(card, "propertyPrice");
    const monthlyRental = getValue(card, "monthlyRental");
    const monthlyMaintenance = getValue(card, "monthlyMaintenance");
    const yearlyOtherCost = getValue(card, "yearlyOtherCost");
    if (propertyPrice <= 0 || monthlyRental < 0 || monthlyMaintenance < 0 || yearlyOtherCost < 0) return showError(card, "Please enter valid property and rental values.");
    const grossYearly = monthlyRental * 12;
    const netYearly = grossYearly - monthlyMaintenance * 12 - yearlyOtherCost;
    showResults(card, [["Net yearly rental", money(netYearly)], ["Gross rental yield", percent(grossYearly / propertyPrice * 100)], ["Net rental yield", percent(netYearly / propertyPrice * 100)]]);
  },
  "sst": (card) => {
    const amount = getValue(card, "beforeSst");
    const rate = getValue(card, "sstPercent");
    if (amount <= 0 || rate < 0) return showError(card, "Please enter a valid amount and SST percentage.");
    const sst = amount * rate / 100;
    showResults(card, [["SST amount", money(sst)], ["Total after SST", money(amount + sst)]]);
  }
};

document.querySelectorAll(".calculator-card").forEach((card) => {
  card.querySelector('[data-action="calculate"]').addEventListener("click", () => {
    actions[card.dataset.calculator](card);
  });

  card.querySelector('[data-action="clear"]').addEventListener("click", () => {
    card.querySelectorAll("input").forEach((input) => {
      input.value = input.defaultValue || "";
    });
    card.querySelector(".error-message").textContent = "";
    card.querySelector(".results").innerHTML = "";
  });
});

document.querySelectorAll(".link-list").forEach((list) => {
  const current = location.pathname.split("/").pop() || "index.html";
  list.innerHTML = calculators
    .filter(([href]) => href !== current)
    .map(([href, label]) => `<a href="${href}">${label}</a>`)
    .join("");
});
