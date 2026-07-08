const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzNX3drD41uhUp8w43b5oKjdSoAMmk_yNx5iFTZd20u8EiiMJ3MmNA1xd3Yl9URFVsC/exec";

let transactionCount = 0;

const nameInput = document.getElementById("custName");
const consumptionInput = document.getElementById("consumption");
const typeSelect = document.getElementById("custType");
const generateBtn = document.getElementById("generateBtn");
const resetBtn = document.getElementById("resetBtn");
const txnCountSpan = document.getElementById("txnCount");
const errorMsg = document.getElementById("errorMsg");
const billOutput = document.getElementById("billOutput");

function getRatePerCubicMeter(consumption) {

  const rateTable = [
    { min: 1,  max: 20,       rate: 25.00 },
    { min: 21, max: 40,       rate: 35.00 },
    { min: 41, max: 60,       rate: 45.00 },
    { min: 61, max: Infinity, rate: 60.00 }
  ];

  for (let i = 0; i < rateTable.length; i++) {
    if (consumption >= rateTable[i].min && consumption <= rateTable[i].max) {
      return rateTable[i].rate;
    }
  }
  return 0;
}

function getDiscountRate(customerType) {
  let discountRate;
  switch (customerType) {
    case "Senior Citizen":
      discountRate = 0.25;
      break;
    case "Solo Parent":
      discountRate = 0.15;
      break;
    case "Regular":
    default:
      discountRate = 0;
      break;
  }
  return discountRate;
}

function validateInputs(name, consumption) {
  if (name === "") {
    return "Please enter the customer name.";
  }
  if (consumption === "" || isNaN(consumption)) {
    return "Please enter a valid water consumption value.";
  }
  if (Number(consumption) <= 0) {
    return "Water consumption must be greater than zero.";
  }
  return "";
}

function generateBill() {
  const name = nameInput.value.trim();
  const consumptionValue = consumptionInput.value.trim();
  const customerType = typeSelect.value;

  const validationError = validateInputs(name, consumptionValue);
  if (validationError !== "") {
    errorMsg.textContent = validationError;
    billOutput.textContent = "";
    return;
  }
  errorMsg.textContent = "";

  const consumption = Number(consumptionValue);

  const rate = getRatePerCubicMeter(consumption);
  const discountRate = getDiscountRate(customerType);

  const totalAmount = consumption * rate;
  const discountAmount = totalAmount * discountRate;
  const finalBill = totalAmount - discountAmount;

  const statement =
`================================
        WATER BILLING
================================
Customer Name : ${name}
Customer Type : ${customerType}
Water Usage   : ${consumption} cu.m
Rate          : \u20B1${rate.toFixed(2)} / cu.m
--------------------------------
Amount        : \u20B1${totalAmount.toFixed(2)}
Discount      : \u20B1${discountAmount.toFixed(2)}
--------------------------------
TOTAL BILL    : \u20B1${finalBill.toFixed(2)}
================================`;

  billOutput.textContent = statement;

  transactionCount++;
  txnCountSpan.textContent = transactionCount;

  recordTransaction({
    name: name,
    consumption: consumption,
    customerType: customerType,
    rate: rate,
    totalAmount: totalAmount,
    discountAmount: discountAmount,
    finalBill: finalBill
  });
}

function recordTransaction(data) {
  if (!SCRIPT_URL || SCRIPT_URL.indexOf("PASTE_YOUR") === 0) {
    console.warn("Google Apps Script URL is not set. Skipping sheet recording.");
    return;
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
  .then(() => {
    console.log("Transaction sent to Google Sheets.");
  })
  .catch((err) => {
    console.error("Failed to record transaction:", err);
  });
}

function resetForm() {
  nameInput.value = "";
  consumptionInput.value = "";
  typeSelect.value = "Regular";
  errorMsg.textContent = "";
  billOutput.textContent = "";
  nameInput.focus();
}

generateBtn.addEventListener("click", generateBill);
resetBtn.addEventListener("click", resetForm);