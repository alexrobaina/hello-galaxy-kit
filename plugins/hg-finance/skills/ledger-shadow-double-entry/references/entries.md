# Minimal chart of accounts and entry examples

Account numbers are illustrative; keep one chart per project in code, with a test that every account referenced by a builder exists.

| Code | Account | Type |
|---|---|---|
| 1101 | Cash (drawer) | Asset |
| 1102 | Bank / card / transfer | Asset |
| 1201 | Accounts receivable | Asset |
| 1301 | Inventory | Asset |
| 1401 | Input tax recoverable | Asset |
| 1402 | Tax withheld by customers | Asset |
| 2101 | Output tax payable | Liability |
| 2201 | Commissions payable | Liability |
| 2301 | Loans / debts payable | Liability |
| 3901 | Opening balance equity | Equity |
| 4101 | Sales — labour | Income |
| 4102 | Sales — parts | Income |
| 5101 | Cost of parts sold | Expense |
| 5102 | Commission expense | Expense |
| 5201 | Operating expenses | Expense |
| 5301 | Salaries | Expense |
| 5401 | Interest expense | Expense |

All examples use invented amounts.

| Event | Debit | Credit |
|---|---|---|
| Invoice issued: labour 600 + parts 400, tax 16 % | 1201 Receivables 1.160 | 4101 Labour 600 · 4102 Parts 400 · 2101 Tax payable 160 |
| Cost of the parts on that invoice (frozen at issue) | 5101 Cost of parts 250 | 1301 Inventory 250 |
| Commission 10 % on labour | 5102 Commission expense 60 | 2201 Commissions payable 60 |
| Cash payment of 580 (half) | 1101 Cash 580 | 1201 Receivables 580 |
| Customer withholds 75 % of tax on the other half (60), pays 520 by transfer | 1102 Bank 520 · 1402 Tax withheld 60 | 1201 Receivables 580 |
| Commission paid in cash | 2201 Commissions payable 60 | 1101 Cash 60 |
| Salary paid in cash | 5301 Salaries 300 | 1101 Cash 300 |
| Expense 100 + 16 tax, business recovers input tax, paid cash | 5201 Expenses 100 · 1401 Input tax 16 | 1101 Cash 116 |
| Same expense, business does not recover input tax | 5201 Expenses 116 | 1101 Cash 116 |
| Debt payment: principal 200 + interest 20 | 2301 Debts 200 · 5401 Interest 20 | 1101 Cash 220 |
| Inventory purchase on credit | 1301 Inventory 500 | 2301 Debts 500 |
| Void of the issued invoice above (before payment) | reverse every line of the issue entries | |
| Employee assigned after issue: commission becomes 60 | 5102 Commission expense 60 (re-costed) | 2201 Commissions payable 60 |
| Opening balance of an old unpaid invoice | 1201 Receivables 800 | 3901 Opening equity 800 |
| Cash put into the drawer from the owner's pocket | 1101 Cash 100 | 3xxx Owner contributions 100 |

Notes:
- Changing the payment method of a payment is a reversal of the old asset line and a new one; it does not touch income.
- A void after payment reverses the payment too (or issues a refund), and both reversals are dated on the void date.
- An entry in a second currency balances separately in that currency; exchange differences need their own account and are out of scope for a first shadow version.
