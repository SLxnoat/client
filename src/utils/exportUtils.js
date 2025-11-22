import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

/**
 * Export utility functions for PDF and Excel
 */

const formatDashboardCurrency = (value = 0) => `₹${Number(value || 0).toLocaleString()}`;
const formatDashboardNumber = (value = 0, suffix = '') => `${Number(value || 0).toLocaleString()}${suffix}`;

// PDF Export Functions
export const exportToPDF = (reportData, reportType, dateRange) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const millName = 'Rice Mill ERP System';

    // Header
    doc.setFontSize(18);
    doc.setTextColor(25, 118, 210); // Primary blue
    doc.text(millName, pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    const title = getReportTitle(reportType);
    doc.text(title, pageWidth / 2, 25, { align: 'center' });

    // Date range if applicable
    if (dateRange && dateRange.startDate) {
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        const dateText = `Period: ${dateRange.startDate} to ${dateRange.endDate}`;
        doc.text(dateText, pageWidth / 2, 32, { align: 'center' });
    }

    // Add generated date
    doc.setFontSize(8);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 40);

    let yPos = 48;

    // Content based on report type
    switch (reportType) {
        case 'summary':
            yPos = addSummaryToPDF(doc, reportData, yPos);
            break;
        case 'profit-loss':
            yPos = addProfitLossToPDF(doc, reportData, yPos);
            break;
        case 'customer-outstanding':
            yPos = addCustomerOutstandingToPDF(doc, reportData, yPos);
            break;
        case 'stock-movement':
            yPos = addStockMovementToPDF(doc, reportData, yPos);
            break;
        case 'daily-production':
            yPos = addDailyProductionToPDF(doc, reportData, yPos);
            break;
        default:
            doc.text('No  data available', 14, yPos);
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(
            `Page ${i} of ${pageCount}`,
            pageWidth / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'center' }
        );
    }

    // Save PDF
    const fileName = `${reportType}_report_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
};

// Excel Export Functions
export const exportToExcel = (reportData, reportType, dateRange) => {
    const workbook = XLSX.utils.book_new();
    const title = getReportTitle(reportType);

    let worksheetData = [];

    // Add header rows
    worksheetData.push([title]);
    if (dateRange && dateRange.startDate) {
        worksheetData.push([`Period: ${dateRange.startDate} to ${dateRange.endDate}`]);
    }
    worksheetData.push([`Generated: ${new Date().toLocaleString()}`]);
    worksheetData.push([]); // Empty row

    // Content based on report type
    switch (reportType) {
        case 'summary':
            worksheetData = worksheetData.concat(getSummaryExcelData(reportData));
            break;
        case 'profit-loss':
            worksheetData = worksheetData.concat(getProfitLossExcelData(reportData));
            break;
        case 'customer-outstanding':
            worksheetData = worksheetData.concat(getCustomerOutstandingExcelData(reportData));
            break;
        case 'stock-movement':
            worksheetData = worksheetData.concat(getStockMovementExcelData(reportData));
            break;
        case 'daily-production':
            worksheetData = worksheetData.concat(getDailyProductionExcelData(reportData));
            break;
        default:
            worksheetData.push(['No data available']);
    }

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths
    worksheet['!cols'] = [
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 }
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');

    // Save Excel file
    const fileName = `${reportType}_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
};

// Helper Functions
const getReportTitle = (reportType) => {
    const titles = {
        'summary': 'Summary Report',
        'profit-loss': 'Profit & Loss Report',
        'customer-outstanding': 'Customer Outstanding Report',
        'stock-movement': 'Stock Movement Report',
        'daily-production': 'Daily Production Report'
    };
    return titles[reportType] || 'Report';
};

// PDF Content Generators
const addSummaryToPDF = (doc, data, yPos) => {
    if (!data?.summary) return yPos;

    const summary = data.summary;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Summary Metrics', 14, yPos);
    yPos += 10;

    const metrics = [
        ['Metric', 'Value'],
        ['Today Production', summary.todayProduction?.toString() || '0'],
        ['Today Sales', `₹${(summary.todaySales || 0).toLocaleString()}`],
        ['Total Inventory', `${summary.totalInventory || 0} kg`],
        ['Monthly Expenses', `₹${(summary.monthlyExpenses || 0).toLocaleString()}`]
    ];

    doc.autoTable({
        startY: yPos,
        head: [metrics[0]],
        body: metrics.slice(1),
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
    });

    return doc.lastAutoTable.finalY + 10;
};

const addProfitLossToPDF = (doc, data, yPos) => {
    if (!data?.report) return yPos;

    const report = data.report;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Profit & Loss Statement', 14, yPos);
    yPos += 10;

    const plData = [
        ['Item', 'Amount (₹)'],
        ['Total Revenue', (report.totalRevenue || 0).toLocaleString()],
        ['Total Expenses', (report.totalExpenses || 0).toLocaleString()],
        ['Net Profit', (report.profit || 0).toLocaleString()],
        ['Profit Margin', `${report.profitMargin || 0}%`]
    ];

    doc.autoTable({
        startY: yPos,
        head: [plData[0]],
        body: plData.slice(1),
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
    });

    return doc.lastAutoTable.finalY + 10;
};

const addCustomerOutstandingToPDF = (doc, data, yPos) => {
    if (!data?.report?.customers) return yPos;

    const customers = data.report.customers;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Customer Outstanding (Total: ₹${(data.report.totalOutstanding || 0).toLocaleString()})`, 14, yPos);
    yPos += 10;

    const tableData = customers.map(customer => [
        customer.name,
        customer.phone || 'N/A',
        `₹${(customer.creditLimit || 0).toLocaleString()}`,
        `₹${(customer.outstandingAmount || 0).toLocaleString()}`
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Customer Name', 'Phone', 'Credit Limit', 'Outstanding']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
    });

    return doc.lastAutoTable.finalY + 10;
};

const addStockMovementToPDF = (doc, data, yPos) => {
    if (!data?.movements) return yPos;

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Stock Movement Report', 14, yPos);
    yPos += 10;

    const movements = data.movements;
    const tableData = movements.map(movement => [
        new Date(movement.date).toLocaleDateString(),
        movement.type,
        movement.product || 'N/A',
        `${movement.quantity || 0} kg`,
        movement.reference || 'N/A'
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Date', 'Type', 'Product', 'Quantity', 'Reference']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
    });

    return doc.lastAutoTable.finalY + 10;
};

const addDailyProductionToPDF = (doc, data, yPos) => {
    if (!data?.batches) return yPos;

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Daily Production Report', 14, yPos);
    yPos += 10;

    const batches = data.batches;
    const tableData = batches.map(batch => [
        batch.batchNumber,
        batch.paddyType,
        `${batch.inputKg || 0} kg`,
        `${batch.outputKg || 0} kg`,
        `${batch.efficiency || 0}%`
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Batch #', 'Paddy Type', 'Input', 'Output', 'Efficiency']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
    });

    return doc.lastAutoTable.finalY + 10;
};

// Excel Content Generators
const getSummaryExcelData = (data) => {
    if (!data?.summary) return [['No data available']];

    const summary = data.summary;
    return [
        ['Summary Metrics'],
        [],
        ['Metric', 'Value'],
        ['Today Production', summary.todayProduction?.toString() || '0'],
        ['Today Sales', (summary.todaySales || 0)],
        ['Total Inventory (kg)', summary.totalInventory || 0],
        ['Monthly Expenses', summary.monthlyExpenses || 0]
    ];
};

const getProfitLossExcelData = (data) => {
    if (!data?.report) return [['No data available']];

    const report = data.report;
    return [
        ['Profit & Loss Statement'],
        [],
        ['Item', 'Amount (₹)'],
        ['Total Revenue', report.totalRevenue || 0],
        ['Total Expenses', report.totalExpenses || 0],
        ['Net Profit', report.profit || 0],
        ['Profit Margin (%)', report.profitMargin || 0]
    ];
};

const getCustomerOutstandingExcelData = (data) => {
    if (!data?.report?.customers) return [['No data available']];

    const result = [
        ['Customer Outstanding Report'],
        [`Total Outstanding: ₹${(data.report.totalOutstanding || 0).toLocaleString()}`],
        [],
        ['Customer Name', 'Phone', 'Credit Limit', 'Outstanding Amount']
    ];

    data.report.customers.forEach(customer => {
        result.push([
            customer.name,
            customer.phone || 'N/A',
            customer.creditLimit || 0,
            customer.outstandingAmount || 0
        ]);
    });

    return result;
};

const getStockMovementExcelData = (data) => {
    if (!data?.movements) return [['No data available']];

    const result = [
        ['Stock Movement Report'],
        [],
        ['Date', 'Type', 'Product', 'Quantity (kg)', 'Reference']
    ];

    data.movements.forEach(movement => {
        result.push([
            new Date(movement.date).toLocaleDateString(),
            movement.type,
            movement.product || 'N/A',
            movement.quantity || 0,
            movement.reference || 'N/A'
        ]);
    });

    return result;
};

const getDailyProductionExcelData = (data) => {
    if (!data?.batches) return [['No data available']];

    const result = [
        ['Daily Production Report'],
        [],
        ['Batch #', 'Paddy Type', 'Input (kg)', 'Output (kg)', 'Efficiency (%)']
    ];

    data.batches.forEach(batch => {
        result.push([
            batch.batchNumber,
            batch.paddyType,
            batch.inputKg || 0,
            batch.outputKg || 0,
            batch.efficiency || 0
        ]);
    });

    return result;
};

// =====================================================
// MODULE-SPECIFIC EXPORT FUNCTIONS
// =====================================================

// Common PDF Header Generator
const generatePDFHeader = (doc, title) => {
    const pageWidth = doc.internal.pageSize.getWidth();
    const millName = 'Rice Mill ERP System';

    doc.setFontSize(18);
    doc.setTextColor(25, 118, 210);
    doc.text(millName, pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(title, pageWidth / 2, 25, { align: 'center' });

    doc.setFontSize(8);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);

    return 45; // Starting Y position for content
};

// Common PDF Footer Generator
const addPDFFooter = (doc) => {
    const pageCount = doc.internal.getNumberOfPages();
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(
            `Page ${i} of ${pageCount}`,
            pageWidth / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'center' }
        );
    }
};

// 1. PROCUREMENT EXPORTS
export const exportPurchaseOrdersToPDF = (purchases) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Purchase Orders');

    const tableData = purchases.map(po => [
        po.poNumber,
        po.supplierId?.name || 'N/A',
        po.paddyType,
        new Date(po.receivedAt || po.createdAt).toLocaleDateString(),
        `${(po.netWeightKg || 0).toLocaleString()} kg`,
        `₹${(po.totalAmount || 0).toLocaleString()}`,
        po.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['PO #', 'Supplier', 'Paddy Type', 'Date', 'Net Weight', 'Total Amount', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 8 }
    });

    addPDFFooter(doc);
    doc.save(`purchase_orders_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportPurchaseOrdersToExcel = (purchases) => {
    const worksheetData = [
        ['Purchase Orders'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['PO #', 'Supplier', 'Paddy Type', 'Date', 'Gross Weight (kg)', 'Tare (kg)', 'Net Weight (kg)', 'Price/kg', 'Transport Cost', 'Unloading Cost', 'Total Amount', 'Status']
    ];

    purchases.forEach(po => {
        worksheetData.push([
            po.poNumber,
            po.supplierId?.name || 'N/A',
            po.paddyType,
            new Date(po.receivedAt || po.createdAt).toLocaleDateString(),
            po.grossWeightKg || 0,
            po.tareKg || 0,
            po.netWeightKg || 0,
            po.pricePerKg || 0,
            po.transportCost || 0,
            po.unloadingCost || 0,
            po.totalAmount || 0,
            po.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(12).fill({ wch: 15 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchase Orders');
    XLSX.writeFile(workbook, `purchase_orders_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 2. SALES EXPORTS
export const exportSalesOrdersToPDF = (orders) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Sales Orders');

    const tableData = orders.map(order => [
        order.orderNumber || order._id.slice(-6),
        order.customerName || order.customerId?.name || 'N/A',
        new Date(order.orderDate || order.createdAt).toLocaleDateString(),
        `₹${(order.totalAmount || 0).toLocaleString()}`,
        order.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Order #', 'Customer', 'Date', 'Total Amount', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] }
    });

    addPDFFooter(doc);
    doc.save(`sales_orders_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportSalesOrdersToExcel = (orders) => {
    const worksheetData = [
        ['Sales Orders'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Order #', 'Customer', 'Date', 'Total Amount', 'Payment Status', 'Delivery Status', 'Status']
    ];

    orders.forEach(order => {
        worksheetData.push([
            order.orderNumber || order._id.slice(-6),
            order.customerName || order.customerId?.name || 'N/A',
            new Date(order.orderDate || order.createdAt).toLocaleDateString(),
            order.totalAmount || 0,
            order.paymentStatus || 'N/A',
            order.deliveryStatus || 'N/A',
            order.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(7).fill({ wch: 18 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Orders');
    XLSX.writeFile(workbook, `sales_orders_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 3. INVENTORY EXPORTS
export const exportInventoryToPDF = (items) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Inventory Report');

    const tableData = items.map(item => [
        item.sku || item._id.slice(-6),
        item.name,
        item.category || 'N/A',
        `${(item.quantity || 0).toLocaleString()} ${item.unit || 'kg'}`,
        item.storageLocation || 'N/A',
        item.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['SKU', 'Name', 'Category', 'Quantity', 'Location', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] }
    });

    addPDFFooter(doc);
    doc.save(`inventory_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportInventoryToExcel = (items) => {
    const worksheetData = [
        ['Inventory Report'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['SKU', 'Name', 'Category', 'Quantity', 'Unit', 'Minimum Stock', 'Storage Location', 'Status']
    ];

    items.forEach(item => {
        worksheetData.push([
            item.sku || item._id.slice(-6),
            item.name,
            item.category || 'N/A',
            item.quantity || 0,
            item.unit || 'kg',
            item.minimumStock || 0,
            item.storageLocation || 'N/A',
            item.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(8).fill({ wch: 18 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, `inventory_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 4. CUSTOMERS EXPORTS
export const exportCustomersToPDF = (customers) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Customer List');

    const tableData = customers.map(customer => [
        customer.name,
        customer.phone || 'N/A',
        customer.email || 'N/A',
        `₹${(customer.creditLimit || 0).toLocaleString()}`,
        `₹${(customer.outstandingAmount || 0).toLocaleString()}`,
        customer.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Name', 'Phone', 'Email', 'Credit Limit', 'Outstanding', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 9 }
    });

    addPDFFooter(doc);
    doc.save(`customers_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportCustomersToExcel = (customers) => {
    const worksheetData = [
        ['Customer List'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Name', 'Contact Person', 'Phone', 'Email', 'Address', 'Credit Limit', 'Outstanding Amount', 'Status']
    ];

    customers.forEach(customer => {
        worksheetData.push([
            customer.name,
            customer.contactPerson || 'N/A',
            customer.phone || 'N/A',
            customer.email || 'N/A',
            customer.address || 'N/A',
            customer.creditLimit || 0,
            customer.outstandingAmount || 0,
            customer.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(8).fill({ wch: 20 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
    XLSX.writeFile(workbook, `customers_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 4b. USERS EXPORTS
export const exportUsersToPDF = (users = []) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'User Directory');

    const tableData = users.map((user) => [
        user.name,
        user.email,
        user.phone || 'N/A',
        user.role,
        user.status,
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Name', 'Email', 'Phone', 'Role', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 9 },
    });

    addPDFFooter(doc);
    doc.save(`users_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportUsersToExcel = (users = []) => {
    const worksheetData = [
        ['User Directory'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Name', 'Email', 'Phone', 'Role', 'Status'],
    ];

    users.forEach((user) => {
        worksheetData.push([user.name, user.email, user.phone || 'N/A', user.role, user.status]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(5).fill({ wch: 22 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');
    XLSX.writeFile(workbook, `users_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 5. PAYROLL EXPORTS
export const exportPayrollToPDF = (payroll) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Payroll Report');

    const tableData = payroll.map(entry => [
        entry.employeeName || entry.employeeId?.name || 'N/A',
        entry.month || 'N/A',
        entry.daysWorked || 0,
        `₹${(entry.basicSalary || 0).toLocaleString()}`,
        `₹${(entry.allowances || 0).toLocaleString()}`,
        `₹${(entry.deductions || 0).toLocaleString()}`,
        `₹${(entry.netSalary || 0).toLocaleString()}`
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Employee', 'Month', 'Days', 'Basic', 'Allowances', 'Deductions', 'Net Salary']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 8 }
    });

    addPDFFooter(doc);
    doc.save(`payroll_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportPayrollToExcel = (payroll) => {
    const worksheetData = [
        ['Payroll Report'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Employee', 'Month', 'Days Worked', 'Basic Salary', 'Allowances', 'Deductions', 'Overtime', 'Advances', 'Net Salary']
    ];

    payroll.forEach(entry => {
        worksheetData.push([
            entry.employeeName || entry.employeeId?.name || 'N/A',
            entry.month || 'N/A',
            entry.daysWorked || 0,
            entry.basicSalary || 0,
            entry.allowances || 0,
            entry.deductions || 0,
            entry.overtime || 0,
            entry.advances || 0,
            entry.netSalary || 0
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(9).fill({ wch: 15 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Payroll');
    XLSX.writeFile(workbook, `payroll_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 6. ACCOUNTING/EXPENSES EXPORTS
export const exportExpensesToPDF = (expenses) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Expenses Report');

    const tableData = expenses.map(expense => [
        new Date(expense.date || expense.createdAt).toLocaleDateString(),
        expense.category || 'N/A',
        expense.description || 'N/A',
        `₹${(expense.amount || 0).toLocaleString()}`,
        expense.paymentMethod || 'N/A'
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Date', 'Category', 'Description', 'Amount', 'Payment Method']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] }
    });

    addPDFFooter(doc);
    doc.save(`expenses_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportExpensesToExcel = (expenses) => {
    const worksheetData = [
        ['Expenses Report'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Date', 'Category', 'Description', 'Amount', 'Payment Method', 'Status']
    ];

    expenses.forEach(expense => {
        worksheetData.push([
            new Date(expense.date || expense.createdAt).toLocaleDateString(),
            expense.category || 'N/A',
            expense.description || 'N/A',
            expense.amount || 0,
            expense.paymentMethod || 'N/A',
            expense.status || 'N/A'
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(6).fill({ wch: 20 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expenses');
    XLSX.writeFile(workbook, `expenses_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 7. PRODUCTION BATCHES EXPORTS
export const exportProductionBatchesToPDF = (batches) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Production Batches');

    const tableData = batches.map(batch => [
        batch.batchNumber,
        batch.paddyType,
        new Date(batch.productionDate || batch.createdAt).toLocaleDateString(),
        `${(batch.inputKg || 0).toLocaleString()} kg`,
        `${(batch.outputKg || 0).toLocaleString()} kg`,
        `${batch.efficiency || 0}%`,
        batch.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Batch #', 'Paddy Type', 'Date', 'Input', 'Output', 'Efficiency', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 9 }
    });

    addPDFFooter(doc);
    doc.save(`production_batches_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportProductionBatchesToExcel = (batches) => {
    const worksheetData = [
        ['Production Batches'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Batch #', 'Paddy Type', 'Date', 'Input (kg)', 'Output (kg)', 'Bran (kg)', 'Husk (kg)', 'Broken (kg)', 'Efficiency (%)', 'Status']
    ];

    batches.forEach(batch => {
        worksheetData.push([
            batch.batchNumber,
            batch.paddyType,
            new Date(batch.productionDate || batch.createdAt).toLocaleDateString(),
            batch.inputKg || 0,
            batch.outputKg || 0,
            batch.branKg || 0,
            batch.huskKg || 0,
            batch.brokenKg || 0,
            batch.efficiency || 0,
            batch.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(10).fill({ wch: 15 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Production Batches');
    XLSX.writeFile(workbook, `production_batches_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 8. MAINTENANCE LOGS EXPORTS
export const exportMaintenanceLogsToPDF = (logs) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Maintenance Logs');

    const tableData = logs.map(log => [
        log.machineId?.name || 'N/A',
        log.maintenanceType || 'N/A',
        new Date(log.date || log.createdAt).toLocaleDateString(),
        log.description || 'N/A',
        `₹${(log.cost || 0).toLocaleString()}`,
        log.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Machine', 'Type', 'Date', 'Description', 'Cost', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] },
        styles: { fontSize: 8 }
    });

    addPDFFooter(doc);
    doc.save(`maintenance_logs_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportMaintenanceLogsToExcel = (logs) => {
    const worksheetData = [
        ['Maintenance Logs'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Machine', 'Type', 'Date', 'Description', 'Cost', 'Technician', 'Status']
    ];

    logs.forEach(log => {
        worksheetData.push([
            log.machineId?.name || 'N/A',
            log.maintenanceType || 'N/A',
            new Date(log.date || log.createdAt).toLocaleDateString(),
            log.description || 'N/A',
            log.cost || 0,
            log.technicianName || 'N/A',
            log.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(7).fill({ wch: 20 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Maintenance Logs');
    XLSX.writeFile(workbook, `maintenance_logs_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 9. PRODUCTS EXPORTS
export const exportProductsToPDF = (products) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Products List');

    const tableData = products.map(product => [
        product.sku || product._id.slice(-6),
        product.name,
        product.category || 'N/A',
        `${product.weight || 0} kg`,
        `₹${(product.price || 0).toLocaleString()}`,
        product.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['SKU', 'Name', 'Category', 'Weight', 'Price', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] }
    });

    addPDFFooter(doc);
    doc.save(`products_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportProductsToExcel = (products) => {
    const worksheetData = [
        ['Products List'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['SKU', 'Name', 'Category', 'Weight (kg)', 'Price', 'Description', 'Status']
    ];

    products.forEach(product => {
        worksheetData.push([
            product.sku || product._id.slice(-6),
            product.name,
            product.category || 'N/A',
            product.weight || 0,
            product.price || 0,
            product.description || 'N/A',
            product.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(7).fill({ wch: 18 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
    XLSX.writeFile(workbook, `products_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 10. PACKAGING EXPORTS
export const exportPackagingToPDF = (packaging) => {
    const doc = new jsPDF();
    const yPos = generatePDFHeader(doc, 'Packaging Inventory');

    const tableData = packaging.map(item => [
        item.name,
        item.type || 'N/A',
        `${(item.quantity || 0).toLocaleString()} ${item.unit || 'pcs'}`,
        `₹${(item.costPerUnit || 0).toLocaleString()}`,
        item.status
    ]);

    doc.autoTable({
        startY: yPos,
        head: [['Name', 'Type', 'Quantity', 'Cost/Unit', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [25, 118, 210] }
    });

    addPDFFooter(doc);
    doc.save(`packaging_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportPackagingToExcel = (packaging) => {
    const worksheetData = [
        ['Packaging Inventory'],
        [`Generated: ${new Date().toLocaleString()}`],
        [],
        ['Name', 'Type', 'Quantity', 'Unit', 'Cost Per Unit', 'Minimum Stock', 'Status']
    ];

    packaging.forEach(item => {
        worksheetData.push([
            item.name,
            item.type || 'N/A',
            item.quantity || 0,
            item.unit || 'pcs',
            item.costPerUnit || 0,
            item.minimumStock || 0,
            item.status
        ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = Array(7).fill({ wch: 18 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Packaging');
    XLSX.writeFile(workbook, `packaging_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// 11. DASHBOARD SUMMARY EXPORTS
export const exportDashboardSummaryToPDF = (data = {}) => {
    const { overview, production, sales, inventory, financial, generatedAt } = data;
    const doc = new jsPDF();
    let yPos = generatePDFHeader(doc, 'Dashboard Summary');

    const metrics = [
        ['Metric', 'Value'],
        ['Monthly Revenue', formatDashboardCurrency(overview?.totalRevenue)],
        ['Active Orders', formatDashboardNumber(overview?.activeOrders)],
        ['Inventory Value', formatDashboardCurrency(overview?.inventoryValue)],
        ['Inventory Weight', formatDashboardNumber(overview?.inventoryWeight, ' kg')],
        ['Monthly Expenses', formatDashboardCurrency(overview?.totalExpenses)],
    ];

    doc.autoTable({
        startY: yPos,
        head: [metrics[0]],
        body: metrics.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [25, 118, 210] },
    });

    yPos = doc.lastAutoTable.finalY + 6;

    const productionTable = (production?.batchesByMonth || []).map((row) => [
        `${row._id?.month || ''}/${row._id?.year || ''}`,
        row.count || 0,
        formatDashboardNumber(row.totalInput || 0, ' kg'),
        formatDashboardNumber(row.totalOutput || 0, ' kg'),
    ]);

    if (productionTable.length) {
        doc.setFontSize(12);
        doc.text('Production (last periods)', 14, yPos);
        yPos += 4;
        doc.autoTable({
            startY: yPos,
            head: [['Period', 'Batches', 'Input', 'Output']],
            body: productionTable,
            theme: 'grid',
            headStyles: { fillColor: [25, 118, 210] },
        });
        yPos = doc.lastAutoTable.finalY + 6;
    }

    const salesTable = (sales?.salesByMonth || []).map((row) => [
        `${row._id?.month || ''}/${row._id?.year || ''}`,
        row.count || 0,
        formatDashboardCurrency(row.totalAmount || 0),
    ]);

    if (salesTable.length) {
        doc.setFontSize(12);
        doc.text('Sales Pipeline', 14, yPos);
        yPos += 4;
        doc.autoTable({
            startY: yPos,
            head: [['Period', 'Orders', 'Amount']],
            body: salesTable,
            theme: 'grid',
            headStyles: { fillColor: [25, 118, 210] },
        });
        yPos = doc.lastAutoTable.finalY + 6;
    }

    const inventoryTable = (inventory?.finishedGoods || []).slice(0, 8).map((item) => [
        `${item._id?.paddyType || 'N/A'} • ${item._id?.riceGrade || ''}`,
        formatDashboardNumber(item.totalWeight || 0, ' kg'),
        item.count || 0,
    ]);

    if (inventoryTable.length) {
        doc.setFontSize(12);
        doc.text('Finished Goods Snapshot', 14, yPos);
        yPos += 4;
        doc.autoTable({
            startY: yPos,
            head: [['Product', 'Weight', 'Lots']],
            body: inventoryTable,
            theme: 'grid',
            headStyles: { fillColor: [25, 118, 210] },
        });
        yPos = doc.lastAutoTable.finalY + 6;
    }

    const expenseTable = (financial?.expensesByCategory || []).slice(0, 6).map((cat) => [
        cat._id || 'N/A',
        formatDashboardCurrency(cat.totalAmount || 0),
        cat.count || 0,
    ]);

    if (expenseTable.length) {
        doc.setFontSize(12);
        doc.text('Expenses by Category', 14, yPos);
        yPos += 4;
        doc.autoTable({
            startY: yPos,
            head: [['Category', 'Amount', 'Entries']],
            body: expenseTable,
            theme: 'grid',
            headStyles: { fillColor: [25, 118, 210] },
        });
    }

    if (generatedAt) {
        doc.setFontSize(9);
        doc.text(`Data synced: ${new Date(generatedAt).toLocaleString()}`, 14, doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 8 : yPos + 4);
    }

    addPDFFooter(doc);
    doc.save(`dashboard_summary_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportDashboardSummaryToExcel = (data = {}) => {
    const { overview, production, sales, inventory, financial, generatedAt } = data;
    const workbook = XLSX.utils.book_new();
    const sheetData = [
        ['Dashboard Summary'],
        [`Generated: ${new Date(generatedAt || Date.now()).toLocaleString()}`],
        [],
        ['Key Metrics'],
        ['Metric', 'Value'],
        ['Monthly Revenue', overview ? overview.totalRevenue || 0 : 0],
        ['Active Orders', overview ? overview.activeOrders || 0 : 0],
        ['Inventory Value', overview ? overview.inventoryValue || 0 : 0],
        ['Inventory Weight (kg)', overview ? overview.inventoryWeight || 0 : 0],
        ['Monthly Expenses', overview ? overview.totalExpenses || 0 : 0],
        [],
        ['Production'],
        ['Period', 'Batches', 'Input (kg)', 'Output (kg)'],
        ...(production?.batchesByMonth || []).map((row) => [
            `${row._id?.month || ''}/${row._id?.year || ''}`,
            row.count || 0,
            row.totalInput || 0,
            row.totalOutput || 0,
        ]),
        [],
        ['Sales'],
        ['Period', 'Orders', 'Amount'],
        ...(sales?.salesByMonth || []).map((row) => [
            `${row._id?.month || ''}/${row._id?.year || ''}`,
            row.count || 0,
            row.totalAmount || 0,
        ]),
        [],
        ['Finished Goods (Top 8)'],
        ['Product', 'Weight (kg)', 'Lots'],
        ...(inventory?.finishedGoods || []).slice(0, 8).map((item) => [
            `${item._id?.paddyType || 'N/A'} • ${item._id?.riceGrade || ''}`,
            item.totalWeight || 0,
            item.count || 0,
        ]),
        [],
        ['Expense Categories'],
        ['Category', 'Amount', 'Entries'],
        ...(financial?.expensesByCategory || []).slice(0, 8).map((cat) => [cat._id || 'N/A', cat.totalAmount || 0, cat.count || 0]),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    worksheet['!cols'] = Array(5).fill({ wch: 22 });

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Dashboard');
    XLSX.writeFile(workbook, `dashboard_summary_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export default {
    exportToPDF,
    exportToExcel,
    exportPurchaseOrdersToPDF,
    exportPurchaseOrdersToExcel,
    exportSalesOrdersToPDF,
    exportSalesOrdersToExcel,
    exportInventoryToPDF,
    exportInventoryToExcel,
    exportCustomersToPDF,
    exportCustomersToExcel,
    exportUsersToPDF,
    exportUsersToExcel,
    exportPayrollToPDF,
    exportPayrollToExcel,
    exportExpensesToPDF,
    exportExpensesToExcel,
    exportProductionBatchesToPDF,
    exportProductionBatchesToExcel,
    exportMaintenanceLogsToPDF,
    exportMaintenanceLogsToExcel,
    exportProductsToPDF,
    exportProductsToExcel,
    exportPackagingToPDF,
    exportPackagingToExcel,
    exportDashboardSummaryToPDF,
    exportDashboardSummaryToExcel
};
