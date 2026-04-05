const form = document.getElementById('stressForm');
const results = document.getElementById('results');

const dollars = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

function mortgagePayment(principal, annualRate, years) {
  const monthlyRate = annualRate / 100 / 12;
  const totalPayments = years * 12;
  if (monthlyRate === 0) return principal / totalPayments;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) /
    (Math.pow(1 + monthlyRate, totalPayments) - 1);
}

function projectedMonthly(baseTax, baseInsurance, taxGrowth, insuranceGrowth, fixedMonthly, yearsAhead) {
  const projectedTax = (baseTax * Math.pow(1 + taxGrowth / 100, yearsAhead)) / 12;
  const projectedInsurance = (baseInsurance * Math.pow(1 + insuranceGrowth / 100, yearsAhead)) / 12;
  return projectedTax + projectedInsurance + fixedMonthly;
}

function getRisk(ratio) {
  if (ratio < 0.28) return ['Safe', 'good'];
  if (ratio < 0.38) return ['Stretch', 'warn'];
  return ['Danger', 'bad'];
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const homePrice = Number(document.getElementById('homePrice').value);
  const downPayment = Number(document.getElementById('downPayment').value);
  const interestRate = Number(document.getElementById('interestRate').value);
  const loanTerm = Number(document.getElementById('loanTerm').value);
  const propertyTax = Number(document.getElementById('propertyTax').value);
  const insurance = Number(document.getElementById('insurance').value);
  const hoa = Number(document.getElementById('hoa').value);
  const utilities = Number(document.getElementById('utilities').value);
  const maintenance = Number(document.getElementById('maintenance').value);
  const income = Number(document.getElementById('income').value);
  const taxGrowth = Number(document.getElementById('taxGrowth').value);
  const insuranceGrowth = Number(document.getElementById('insuranceGrowth').value);

  const principal = Math.max(homePrice - downPayment, 0);
  const mortgage = mortgagePayment(principal, interestRate, loanTerm);
  const fixedMonthly = mortgage + hoa + utilities + maintenance;
  const currentMonthly = fixedMonthly + propertyTax / 12 + insurance / 12;
  const ratio = currentMonthly / income;
  const [riskLabel] = getRisk(ratio);
  const year3 = projectedMonthly(propertyTax, insurance, taxGrowth, insuranceGrowth, fixedMonthly, 3);
  const year5 = projectedMonthly(propertyTax, insurance, taxGrowth, insuranceGrowth, fixedMonthly, 5);

  document.getElementById('mortgagePayment').textContent = dollars(mortgage);
  document.getElementById('realMonthlyCost').textContent = dollars(currentMonthly);
  document.getElementById('housingRatio').textContent = `${(ratio * 100).toFixed(1)}%`;
  document.getElementById('riskRating').textContent = riskLabel;
  document.getElementById('year3Cost').textContent = dollars(year3);
  document.getElementById('year5Cost').textContent = dollars(year5);

  const message = riskLabel === 'Safe'
    ? 'This looks survivable on paper, but only if your emergency fund and maintenance reserve are real.'
    : riskLabel === 'Stretch'
      ? 'This home may be manageable, but rising escrow, insurance, or repairs could turn it into a pressure cooker.'
      : 'This is danger-zone housing. One tax jump, insurance spike, or repair bill could put serious strain on the household.';

  document.getElementById('riskMessage').textContent = message;
  results.classList.remove('hidden');
});
