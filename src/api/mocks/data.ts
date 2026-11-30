import { API_ENDPOINTS } from '@/api/endpoints';

export const mockPayloads: Record<string, unknown> = {
  [API_ENDPOINTS.DASHBOARD_REVENUE]: { revenue: 142500.0 },
  [API_ENDPOINTS.DASHBOARD_TOTAL_SALES]: { total_sale_count: 842, today_sale_count: 28 },
  [API_ENDPOINTS.DASHBOARD_TOTAL_PURCHASES]: { total_purchase_count: 146, today_purchase_count: 4 },
  [API_ENDPOINTS.DASHBOARD_CUSTOMER_COUNT]: { customer_count: 1248 },
  [API_ENDPOINTS.DASHBOARD_NEW_CUSTOMER_COUNT]: { new_customer_count: 42 },
  [API_ENDPOINTS.DASHBOARD_SALE_OVERVIEW]: {
    '2026-10': { Month: 'October', total_sales: 120, total_product_saled: 290, total_amount: 105000.0 },
    '2026-11': { Month: 'November', total_sales: 145, total_product_saled: 380, total_amount: 133000.0 },
  },
  [API_ENDPOINTS.DASHBOARD_BEST_SELLING_PRODUCTS]: {
    best_selling_products: [
      {
        product_id: 1,
        product_alias: 'chemmeen-novel-olive',
        product_description: 'Chemmeen by Thakazhi Sivasankara Pillai',
        total_qty: 19,
        percentage: '63.33%',
      },
    ],
  },
  [API_ENDPOINTS.DASHBOARD_RECENT_SALES]: [
    {
      id: 104,
      invoice: 104,
      voucher_number: 1004,
      date: '2026-11-20T14:30:00Z',
      customer: 'Rahul Menon',
      amount: 700.0,
      status: 'Completed',
      details: [
        { product_id: 3, product_alias: 'Ippol Allenkil Eppol', quantity: 2, unit_name: 'Pcs', price: 350.0, total: 700.0 },
      ],
    },
  ],
  [API_ENDPOINTS.DASHBOARD_RECENT_PURCHASES]: [
    { id: 45, invoice: 8021, voucher_number: 501, date: '2026-11-19T11:00:00Z', vendor_name: 'Olive Publications', amount: 25000.0, status: 'Received' },
  ],
  [API_ENDPOINTS.PRODUCT_AUTHOR_ROYALTY_SUMMARY]: {
    summary: { total_authors: 2, total_royalty_amount: 820.0, total_units_sold: 36 },
    data: [
      {
        author_id: 1,
        author_name: 'English Books',
        bio: 'vvvvvvvvvvvvvvvvvvvv',
        photo: '/media/authors/photos/724d6b97-2931-4b77-9f67-8c63f9236a57.png',
        total_royalty_amount: 520.0,
        payable_balance: 360.0,
        total_units_sold: 26,
        total_products: 1,
        products: [
          {
            product_id: 1,
            product_name: 'Chemmeen by Thakazhi Sivasankara Pillai',
            product_alias: 'chemmeen-novel-olive',
            royalty_rate: 20.0,
            units_sold: 26,
            product_royalty_amount: 520.0,
            agreement_date: '2026-11-20',
            expiry_date: '2027-11-20',
          },
        ],
      },
      {
        author_id: 2,
        author_name: 'nike sacai',
        bio: 'tyyyyyy',
        photo: null,
        total_royalty_amount: 300.0,
        payable_balance: 300.0,
        total_units_sold: 10,
        total_products: 1,
        products: [
          {
            product_id: 2,
            product_name: 'Mayyazhippuzhayude Theerangalil by M. Mukundan',
            product_alias: 'mayyazhippuzha-mukundan-olive',
            royalty_rate: 30.0,
            units_sold: 10,
            product_royalty_amount: 300.0,
            agreement_date: '2026-11-20',
            expiry_date: '2027-11-20',
          },
        ],
      },
    ],
  },
  [API_ENDPOINTS.REPORT_TRADING_PNL]: { total_income: 185000.0, total_expense: 42500.0, gross_profit: 142500.0, net_profit: 118200.0 },
  [API_ENDPOINTS.REPORT_BALANCE_SHEET]: { total_assets: 1250000.0, total_liabilities: 450000.0, capital_equity: 800000.0 },
  [API_ENDPOINTS.REPORT_TRIAL_BALANCE]: [],
  [API_ENDPOINTS.REPORT_CASH_FLOW]: { opening_balance: 0, total_inflow: 0, total_outflow: 0, closing_balance: 0 },
  [API_ENDPOINTS.REPORT_BANK_FLOW]: { opening_balance: 0, total_inflow: 0, total_outflow: 0, closing_balance: 0 },
  [API_ENDPOINTS.REPORT_SUNDRY_DEBTORS]: [{ customer_id: 12, customer_name: 'Rahul Menon', outstanding_balance: 3500.0, credit_limit: 10000.0, overdue_days: 14 }],
  [API_ENDPOINTS.REPORT_LEDGER_POSTINGS]: [],
  [API_ENDPOINTS.REPORT_CURRENT_STOCKS]: [{ product_id: 3, product_alias: 'Ippol Allenkil Eppol', current_stock: 42.0, unit: 'Pcs', min_stock: 10, max_stock: 100 }],
  [API_ENDPOINTS.REPORT_STOCK_VALUES]: { total_stock_cost_value: 485000.0, total_stock_retail_value: 725000.0, potential_margin: 240000.0 },
  [API_ENDPOINTS.REPORT_BATCH_EXPIRED]: [],
  [API_ENDPOINTS.REPORT_TAX_FILE]: {
    summary: {
      total_taxable_in: 50000.0,
      total_tax_in: 9000.0,
      total_taxable_out: 80000.0,
      total_tax_out: 14400.0,
      net_tax_payable: 5400.0,
      status: 'Tax Payable',
    },
    tax_wise_breakdown: [
      { tax_id: 1, tax_name: 'GST 18%', tax_rate: 18, total_in_tax: 9000, total_out_tax: 14400, net_tax: 5400 },
    ],
  },
  [API_ENDPOINTS.REPORT_TAX_IN]: { summary: { tax_breakdown: [] }, transactions: [] },
  [API_ENDPOINTS.REPORT_TAX_OUT]: { summary: { tax_breakdown: [] }, transactions: [] },
  [API_ENDPOINTS.DELIVERY_ORDER_DELIVERIES]: [],
};
