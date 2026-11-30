export interface EndpointDescriptor {
  id: string;
  group:
    | 'Dashboard'
    | 'Financials & Cash/Bank'
    | 'Sales, Purchases & Returns'
    | 'Inventory & Stock'
    | 'Royalties, Staff & Cashiers'
    | 'Tax'
    | 'Delivery & Logistics';
  method: 'GET' | 'POST';
  path: string;
  label: string;
  usesDateRange: boolean;
}

export const API_ENDPOINTS = {
  // 1. Authentication
  AUTH_LOGIN: '/Auth/login',
  AUTH_REFRESH: '/Auth/refresh',
  AUTH_LOGOUT: '/Auth/logout',

  // 2. Executive Dashboard
  DASHBOARD_REVENUE: '/Dashboard/revenue',
  DASHBOARD_SALE_OVERVIEW: '/Dashboard/sale-overview',
  DASHBOARD_TOTAL_SALES: '/Dashboard/total-sales',
  DASHBOARD_TOTAL_PURCHASES: '/Dashboard/total-purchases',
  DASHBOARD_CUSTOMER_COUNT: '/Dashboard/customer-count',
  DASHBOARD_NEW_CUSTOMER_COUNT: '/Dashboard/new-customer-count',
  DASHBOARD_BEST_SELLING_PRODUCTS: '/Dashboard/best-selling-products',
  DASHBOARD_RECENT_SALES: '/Dashboard/recent-sales',
  DASHBOARD_RECENT_PURCHASES: '/Dashboard/recent-purchases',

  // 3. Financials & Cash/Bank
  REPORT_TRADING_PNL: '/Reports/trading-profit-losses',
  REPORT_BALANCE_SHEET: '/Reports/balance-sheets',
  REPORT_TRIAL_BALANCE: '/Reports/accounts/trial-balance',
  REPORT_CASH_FLOW: '/Reports/ledger-postings/cash-flow',
  REPORT_BANK_FLOW: '/Reports/ledger-postings/bank-flow',
  REPORT_SUNDRY_DEBTORS: '/Reports/sundry-debtors',
  REPORT_LEDGER_POSTINGS: '/Reports/ledger-postings/by-date-range',

  // 4. Sales, Purchases & Returns
  REPORT_SALES_SUMMARY: '/Reports/sales/summary',
  REPORT_SALES_SETTLEMENT: '/Reports/sales/summary/settlement',
  REPORT_PURCHASES_SUMMARY: '/Reports/purchases/summary',
  REPORT_PURCHASES_SETTLEMENT: '/Reports/purchases/summary/settlement',
  REPORT_SALE_RETURNS_SUMMARY: '/Reports/sale-returns/summary',
  REPORT_PURCHASE_RETURNS_SUMMARY: '/Reports/purchase-returns/summary',
  REPORT_GROUP_WISE_SALE: '/Reports/group-wise-sale',
  REPORT_GROUP_WISE_PURCHASE: '/Reports/group-wise-purchase',
  REPORT_DISCOUNTS: '/Reports/discounts',
  TRANSACTION_SALES_ORDERS: '/Transaction/sales-orders',
  TRANSACTION_SALE_ORDERS_UPDATE_STATUS: '/Transaction/sale-orders/update-status',
  REPORT_SALE_BY_CUSTOMER: '/Reports/sale-by-customer',
  PRODUCT_SALE_RETURN_REQUESTS: '/Product/sale-return-requests',
  TRANSACTION_SALE_RETURN_APPROVE: '/Transaction/sale-return-approve',
  TRANSACTION_SALE_RETURN_REJECT: '/Transaction/sale-return-reject',

  // 5. Inventory & Stock
  REPORT_CURRENT_STOCKS: '/Reports/stocks/current-stocks',
  REPORT_STOCK_VALUES: '/Reports/stocks/stock-values',
  REPORT_PRODUCT_RANKINGS: '/Reports/stocks/product-rankings',
  REPORT_PRODUCT_REVENUE_RANKINGS: '/Reports/stocks/product-revenue-rankings',
  REPORT_BATCH_EXPIRED: '/Reports/stocks/batch-expired',

  // 6. Royalties, Staff & Cashiers
  PRODUCT_AUTHOR_ROYALTY_SUMMARY: '/Product/author-royalty-summary',
  REPORT_CASHIER_LOGS_ACTIVE: '/Reports/cashier-logs/active',
  REPORT_CASHIER_REPORT: '/Reports/cashier-report',
  REPORT_EMPLOYEES_PENDING_SALARY: '/Reports/employees/pending-salary',
  REPORT_EMPLOYEES_PAY_SALARY: '/Reports/employees/pay-salary',
  HR_EMPLOYEES: '/HumanResource/employees',
  HR_EMPLOYEE_LEAVES: '/HumanResource/employee-leaves',

  // 7. Tax Reports (GST)
  REPORT_TAX_FILE: '/Reports/tax-file',
  REPORT_TAX_IN: '/Reports/tax-in',
  REPORT_TAX_OUT: '/Reports/tax-out',

  // 8. Delivery & Logistics
  DELIVERY_BOYS: '/DeliveryBoy/delivery-boys',
  DELIVERY_ORDER_DELIVERIES: '/DeliveryBoy/order-deliveries',
} as const;

export const ENDPOINT_REGISTRY: EndpointDescriptor[] = [
  // Dashboard
  { id: 'dash-rev', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_REVENUE, label: 'Total Revenue', usesDateRange: true },
  { id: 'dash-overview', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_SALE_OVERVIEW, label: 'Sales Overview / Chart', usesDateRange: true },
  { id: 'dash-sales', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_TOTAL_SALES, label: 'Total Sales Count', usesDateRange: true },
  { id: 'dash-purch', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_TOTAL_PURCHASES, label: 'Total Purchases Count', usesDateRange: true },
  { id: 'dash-cust', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_CUSTOMER_COUNT, label: 'Total Customers', usesDateRange: true },
  { id: 'dash-new-cust', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_NEW_CUSTOMER_COUNT, label: 'New Customers', usesDateRange: true },
  { id: 'dash-best', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_BEST_SELLING_PRODUCTS, label: 'Best Selling Products', usesDateRange: true },
  { id: 'dash-rec-sale', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_RECENT_SALES, label: 'Recent Sales', usesDateRange: true },
  { id: 'dash-rec-purch', group: 'Dashboard', method: 'GET', path: API_ENDPOINTS.DASHBOARD_RECENT_PURCHASES, label: 'Recent Purchases', usesDateRange: true },

  // Financials
  { id: 'fin-pnl', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_TRADING_PNL, label: 'Profit & Loss', usesDateRange: true },
  { id: 'fin-bs', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_BALANCE_SHEET, label: 'Balance Sheet', usesDateRange: true },
  { id: 'fin-tb', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_TRIAL_BALANCE, label: 'Trial Balance', usesDateRange: true },
  { id: 'fin-cf', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_CASH_FLOW, label: 'Cash Flow', usesDateRange: true },
  { id: 'fin-bf', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_BANK_FLOW, label: 'Bank Flow', usesDateRange: true },
  { id: 'fin-debtors', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_SUNDRY_DEBTORS, label: 'Sundry Debtors', usesDateRange: true },
  { id: 'fin-ledger', group: 'Financials & Cash/Bank', method: 'GET', path: API_ENDPOINTS.REPORT_LEDGER_POSTINGS, label: 'Ledger Postings by Date', usesDateRange: true },

  // Sales, Purchases & Returns
  { id: 'sales-sum', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_SALES_SUMMARY, label: 'Sales Summary', usesDateRange: true },
  { id: 'sales-settle', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_SALES_SETTLEMENT, label: 'Sales Settlement', usesDateRange: true },
  { id: 'purch-sum', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_PURCHASES_SUMMARY, label: 'Purchase Summary', usesDateRange: true },
  { id: 'purch-settle', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_PURCHASES_SETTLEMENT, label: 'Purchase Settlement', usesDateRange: true },
  { id: 'sale-ret', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_SALE_RETURNS_SUMMARY, label: 'Sale Returns Summary', usesDateRange: true },
  { id: 'purch-ret', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_PURCHASE_RETURNS_SUMMARY, label: 'Purchase Returns Summary', usesDateRange: true },
  { id: 'ret-req', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.PRODUCT_SALE_RETURN_REQUESTS, label: 'Sale Return Requests', usesDateRange: false },
  { id: 'grp-sale', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_GROUP_WISE_SALE, label: 'Category-wise Sales', usesDateRange: true },
  { id: 'grp-purch', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_GROUP_WISE_PURCHASE, label: 'Category-wise Purchases', usesDateRange: true },
  { id: 'discounts', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.REPORT_DISCOUNTS, label: 'Discount Report', usesDateRange: true },
  { id: 'tx-orders', group: 'Sales, Purchases & Returns', method: 'GET', path: API_ENDPOINTS.TRANSACTION_SALES_ORDERS, label: 'Sales Orders Pipeline', usesDateRange: false },

  // Inventory & Stock
  { id: 'stk-cur', group: 'Inventory & Stock', method: 'GET', path: API_ENDPOINTS.REPORT_CURRENT_STOCKS, label: 'Current Stock', usesDateRange: false },
  { id: 'stk-val', group: 'Inventory & Stock', method: 'GET', path: API_ENDPOINTS.REPORT_STOCK_VALUES, label: 'Total Stock Valuation', usesDateRange: true },
  { id: 'stk-rank', group: 'Inventory & Stock', method: 'GET', path: API_ENDPOINTS.REPORT_PRODUCT_RANKINGS, label: 'Top Products by Qty', usesDateRange: true },
  { id: 'stk-rev', group: 'Inventory & Stock', method: 'GET', path: API_ENDPOINTS.REPORT_PRODUCT_REVENUE_RANKINGS, label: 'Top Products by Revenue', usesDateRange: true },
  { id: 'stk-exp', group: 'Inventory & Stock', method: 'GET', path: API_ENDPOINTS.REPORT_BATCH_EXPIRED, label: 'Expired Stock Alerts', usesDateRange: true },

  // Royalties, Staff & Cashiers
  { id: 'royalty', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.PRODUCT_AUTHOR_ROYALTY_SUMMARY, label: 'Author Royalty & Payable Summary', usesDateRange: true },
  { id: 'cash-act', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.REPORT_CASHIER_LOGS_ACTIVE, label: 'Active Cashiers', usesDateRange: false },
  { id: 'cash-rep', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.REPORT_CASHIER_REPORT, label: 'Cashier Daily Report', usesDateRange: true },
  { id: 'emp-pend', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.REPORT_EMPLOYEES_PENDING_SALARY, label: 'Pending Salaries', usesDateRange: true },
  { id: 'emp-paid', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.REPORT_EMPLOYEES_PAY_SALARY, label: 'Paid Salaries', usesDateRange: true },
  { id: 'hr-emp', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.HR_EMPLOYEES, label: 'Employee Directory', usesDateRange: false },
  { id: 'hr-leaves', group: 'Royalties, Staff & Cashiers', method: 'GET', path: API_ENDPOINTS.HR_EMPLOYEE_LEAVES, label: 'Employee Leaves', usesDateRange: false },

  // Tax
  { id: 'tax-file', group: 'Tax', method: 'GET', path: API_ENDPOINTS.REPORT_TAX_FILE, label: 'Tax Filing Summary', usesDateRange: true },
  { id: 'tax-in', group: 'Tax', method: 'GET', path: API_ENDPOINTS.REPORT_TAX_IN, label: 'Input Tax (Purchase)', usesDateRange: true },
  { id: 'tax-out', group: 'Tax', method: 'GET', path: API_ENDPOINTS.REPORT_TAX_OUT, label: 'Output Tax (Sale)', usesDateRange: true },

  // Delivery & Logistics
  { id: 'del-boys', group: 'Delivery & Logistics', method: 'GET', path: API_ENDPOINTS.DELIVERY_BOYS, label: 'Delivery Boys', usesDateRange: false },
  { id: 'del-orders', group: 'Delivery & Logistics', method: 'GET', path: API_ENDPOINTS.DELIVERY_ORDER_DELIVERIES, label: 'Order Deliveries', usesDateRange: false },
];
