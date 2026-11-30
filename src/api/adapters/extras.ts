import { extractArray, isRecord, pickNumber, pickString } from './common';

export interface EmployeeItem {
  id: string;
  name: string;
  designation: string;
  department: string;
  mobile: string;
}

export interface EmployeeLeaveItem {
  employeeName: string;
  leaveType: string;
  date: string;
}

export interface DeliveryBoyItem {
  id: string;
  name: string;
  mobile: string;
  activeOrdersCount: number;
  status: string;
}

export interface OrderDeliveryItem {
  id: string;
  orderId: string;
  deliveryBoyName: string;
  deliveryBoyMobile: string;
  orderAmount: number;
  assignedAt: string;
  status: string;
}

export function normalizeEmployees(raw: unknown): EmployeeItem[] {
  const rows = extractArray(raw, ['employees', 'items']);
  return rows.map((row, idx) => {
    const desigRec = isRecord(row.designation) ? row.designation : null;
    const pkgRec = isRecord(row.salary_package) ? row.salary_package : null;
    return {
      id: pickString(row, ['id'], `emp-${idx}`),
      name: pickString(row, ['name', 'employee_name'], 'Staff Member'),
      designation: desigRec
        ? pickString(desigRec, ['title', 'name'], 'Staff')
        : pickString(row, ['designation', 'role'], 'Staff'),
      department: pkgRec
        ? pickString(pkgRec, ['name'], 'General')
        : pickString(row, ['department'], 'General'),
      mobile: pickString(row, ['mobile', 'phone'], ''),
    };
  });
}

export function normalizeEmployeeLeaves(raw: unknown): EmployeeLeaveItem[] {
  const rows = extractArray(raw, ['leaves', 'items']);
  return rows.map((row) => {
    const empRec = isRecord(row.employee) ? row.employee : null;
    const dayVal = pickString(row, ['day'], '');
    return {
      employeeName: empRec
        ? pickString(empRec, ['name'], 'Staff Member')
        : pickString(row, ['employee_name', 'name'], 'Staff Member'),
      leaveType: pickString(
        row,
        ['leave_type', 'type', 'reason'],
        dayVal ? `${dayVal} day` : 'Leave'
      ),
      date: pickString(row, ['date'], ''),
    };
  });
}

export function normalizeDeliveryBoys(raw: unknown): DeliveryBoyItem[] {
  const rows = extractArray(raw, ['delivery_boys', 'riders', 'items']);
  return rows.map((row, idx) => ({
    id: pickString(row, ['id'], `db-${idx}`),
    name: pickString(row, ['name'], 'Rider'),
    mobile: pickString(row, ['mobile', 'phone'], ''),
    activeOrdersCount: pickNumber(row, ['active_orders_count', 'orders_count']),
    status: pickString(row, ['status', 'role_name'], 'Active'),
  }));
}

export function normalizeOrderDeliveries(raw: unknown): OrderDeliveryItem[] {
  const rows = extractArray(raw, ['deliveries', 'orders', 'items']);
  return rows.map((row, idx) => {
    const orderRec = isRecord(row.sales_order) ? row.sales_order : null;
    const riderRec = isRecord(row.delivery_boy) ? row.delivery_boy : null;
    return {
      id: pickString(row, ['id'], `del-${idx}`),
      orderId: orderRec
        ? pickString(orderRec, ['id'], `ord-${idx}`)
        : pickString(row, ['order_id', 'sales_order', 'id'], `ord-${idx}`),
      deliveryBoyName: riderRec
        ? pickString(riderRec, ['name'], 'Unassigned')
        : pickString(row, ['delivery_boy', 'rider_name'], 'Unassigned'),
      deliveryBoyMobile: riderRec ? pickString(riderRec, ['mobile', 'phone'], '') : '',
      orderAmount: orderRec
        ? pickNumber(orderRec, ['amount', 'total_amount'])
        : pickNumber(row, ['amount', 'cod_amount']),
      assignedAt: pickString(
        row,
        ['date_time', 'created_at'],
        orderRec ? pickString(orderRec, ['date'], '') : ''
      ),
      status: pickString(
        row,
        ['status'],
        orderRec ? pickString(orderRec, ['status'], 'Pending') : 'Pending'
      ),
    };
  });
}
