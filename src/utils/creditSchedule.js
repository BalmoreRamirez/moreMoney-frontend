function roundMoney(value) {
  return parseFloat(value.toFixed(2))
}

/** Espejo de la tabla de amortización generada por creditosController. */
export function calculateCreditSchedule({ capital, monthlyRate, installments, interestType }) {
  const principal = Number(capital)
  const rate = Number(monthlyRate)
  const count = Number(installments)
  if (!Number.isFinite(principal) || principal <= 0
    || !Number.isFinite(rate) || rate < 0
    || !Number.isSafeInteger(count) || count <= 0) return null

  const rows = []
  if (interestType === 'simple') {
    let baseCapital = roundMoney(principal / count)
    if (baseCapital * (count - 1) > principal + 1e-9) baseCapital = Math.floor(principal * 100 / count + 1e-9) / 100
    const monthlyInterest = roundMoney(principal * rate)
    for (let i = 0; i < count; i++) {
      const periodCapital = i === count - 1
        ? roundMoney(principal - baseCapital * (count - 1))
        : baseCapital
      rows.push({
        capital: periodCapital,
        interest: monthlyInterest,
        total: roundMoney(periodCapital + monthlyInterest),
      })
    }
  } else if (interestType === 'compuesto') {
    const fixedInstallment = rate === 0
      ? roundMoney(principal / count)
      : roundMoney(principal * rate * Math.pow(1 + rate, count)
        / (Math.pow(1 + rate, count) - 1))
    let balance = principal
    for (let i = 0; i < count; i++) {
      const last = i === count - 1
      const interest = roundMoney(balance * rate)
      const gross = roundMoney(fixedInstallment - interest)
      const maximum = roundMoney(balance - 0.01 * (count - 1 - i))
      const periodCapital = last
        ? roundMoney(balance)
        : Math.max(0.01, Math.min(gross, maximum))
      rows.push({
        capital: periodCapital,
        interest,
        total: last || periodCapital !== gross ? roundMoney(periodCapital + interest) : fixedInstallment,
      })
      balance = roundMoney(balance - periodCapital)
    }
  } else {
    return null
  }

  return {
    installment: rows[0].total,
    totalInterest: roundMoney(rows.reduce((sum, row) => sum + row.interest, 0)),
    totalPayment: roundMoney(rows.reduce((sum, row) => sum + row.total, 0)),
    rows,
  }
}
