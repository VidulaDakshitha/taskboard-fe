import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, pdf } from '@react-pdf/renderer';
import { Invoice } from '../services/InvoiceManagement.service';
import { format } from 'date-fns';

// Define the company information (this should ideally come from a config or API)
const COMPANY_INFO = {
  name: 'Ledger Board',
  address: '123 Business Street',
  city: 'New York, NY 10001',
  phone: '+1 (555) 123-4567',
  email: 'hello@ledgerboard.com',
  website: 'www.ledgerboard.com',
  taxId: 'TAX ID: 12-3456789'
};

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    paddingTop: 30,
    paddingLeft: 30,
    paddingRight: 30,
    paddingBottom: 60,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#688DD7',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#688DD7',
    marginBottom: 5,
  },
  companyDetails: {
    fontSize: 9,
    color: '#666666',
    lineHeight: 1.4,
  },
  invoiceTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#5E5873',
    textAlign: 'right',
    marginBottom: 10,
  },
  invoiceNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#688DD7',
    textAlign: 'right',
  },
  billingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  billingColumn: {
    flex: 1,
    marginRight: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#5E5873',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  billingInfo: {
    fontSize: 10,
    color: '#666666',
    lineHeight: 1.4,
  },
  invoiceDetails: {
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 5,
    marginBottom: 25,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  detailLabel: {
    fontSize: 10,
    color: '#666666',
    fontWeight: 'bold',
  },
  detailValue: {
    fontSize: 10,
    color: '#5E5873',
  },
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#688DD7',
    color: '#FFFFFF',
    padding: 12,
    fontWeight: 'bold',
    fontSize: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
    padding: 12,
    minHeight: 35,
  },
  tableRowAlt: {
    backgroundColor: '#F8F9FA',
  },
  descriptionCol: {
    flex: 3,
    paddingRight: 10,
  },
  quantityCol: {
    flex: 1,
    textAlign: 'center',
  },
  rateCol: {
    flex: 1.2,
    textAlign: 'right',
  },
  amountCol: {
    flex: 1.2,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  totalsSection: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 200,
    marginBottom: 5,
    paddingVertical: 3,
  },
  totalLabel: {
    fontSize: 10,
    color: '#666666',
  },
  totalValue: {
    fontSize: 10,
    color: '#5E5873',
    fontWeight: 'bold',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 200,
    backgroundColor: '#688DD7',
    color: '#FFFFFF',
    padding: 8,
    marginTop: 5,
  },
  grandTotalLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  grandTotalValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  notesSection: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#F8F9FA',
    borderRadius: 5,
  },
  notesTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#5E5873',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 9,
    color: '#666666',
    lineHeight: 1.4,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    color: '#666666',
    fontSize: 8,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    paddingTop: 10,
  },
  statusBadge: {
    backgroundColor: '#28C76F',
    color: '#FFFFFF',
    padding: 5,
    borderRadius: 3,
    fontSize: 8,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 5,
  },
  statusOverdue: {
    backgroundColor: '#EA5455',
  },
  statusOpen: {
    backgroundColor: '#FF9F43',
  },
  statusCancelled: {
    backgroundColor: '#6B7A99',
  },
});

// Define the invoice line items interface
interface InvoiceLineItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

// Sample line items for demonstration (in real app, this would come from API)
const getInvoiceLineItems = (invoice: Invoice): InvoiceLineItem[] => {
  // For demonstration, create realistic line items based on invoice description
  const baseAmount = parseFloat(invoice.amount);
  
  if (invoice.description?.toLowerCase().includes('maintenance')) {
    return [
      {
        description: 'Monthly Property Maintenance Services',
        quantity: 1,
        rate: baseAmount * 0.6,
        amount: baseAmount * 0.6,
      },
      {
        description: 'Equipment and Supplies',
        quantity: 1,
        rate: baseAmount * 0.25,
        amount: baseAmount * 0.25,
      },
      {
        description: 'Labor and Oversight',
        quantity: 1,
        rate: baseAmount * 0.15,
        amount: baseAmount * 0.15,
      },
    ];
  } else if (invoice.description?.toLowerCase().includes('plumbing')) {
    return [
      {
        description: 'Plumbing Repair Services',
        quantity: 4,
        rate: baseAmount * 0.7 / 4,
        amount: baseAmount * 0.7,
      },
      {
        description: 'Parts and Materials',
        quantity: 1,
        rate: baseAmount * 0.3,
        amount: baseAmount * 0.3,
      },
    ];
  } else if (invoice.description?.toLowerCase().includes('hvac')) {
    return [
      {
        description: 'HVAC System Upgrade',
        quantity: 1,
        rate: baseAmount * 0.8,
        amount: baseAmount * 0.8,
      },
      {
        description: 'Installation and Configuration',
        quantity: 1,
        rate: baseAmount * 0.2,
        amount: baseAmount * 0.2,
      },
    ];
  } else {
    return [
      {
        description: invoice.description || 'Professional Services',
        quantity: 1,
        rate: baseAmount,
        amount: baseAmount,
      },
    ];
  }
};

// Calculate totals
const calculateTotals = (lineItems: InvoiceLineItem[]) => {
  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const taxRate = 0.08; // 8% tax
  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;
  
  return { subtotal, taxAmount, total };
};

// Format currency
const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

// Get status badge style
const getStatusBadgeStyle = (status: string) => {
  const baseStyle = styles.statusBadge;
  switch (status) {
    case 'paid':
      return baseStyle;
    case 'overdue':
      return [baseStyle, styles.statusOverdue];
    case 'open':
      return [baseStyle, styles.statusOpen];
    case 'cancelled':
      return [baseStyle, styles.statusCancelled];
    default:
      return [baseStyle, styles.statusOpen];
  }
};

// Define the PDF Invoice Document component
const InvoicePDFDocument: React.FC<{ invoice: Invoice }> = ({ invoice }) => {
  const lineItems = getInvoiceLineItems(invoice);
  const { subtotal, taxAmount, total } = calculateTotals(lineItems);
  const dueDate = new Date(invoice.due_date);
  const invoiceDate = new Date(invoice.invoice_date);
  const isOverdue = dueDate < new Date() && invoice.status !== 'paid';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{COMPANY_INFO.name}</Text>
            <Text style={styles.companyDetails}>
              {COMPANY_INFO.address}{'\n'}
              {COMPANY_INFO.city}{'\n'}
              Phone: {COMPANY_INFO.phone}{'\n'}
              Email: {COMPANY_INFO.email}{'\n'}
              {COMPANY_INFO.website}
            </Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
            <View style={getStatusBadgeStyle(invoice.status)}>
              <Text>{invoice.status.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Billing Information */}
        <View style={styles.billingSection}>
          <View style={styles.billingColumn}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={styles.billingInfo}>
              {invoice.vendor_name}{'\n'}
              {invoice.property_name}{'\n'}
              Business Address{'\n'}
              City, State 00000
            </Text>
          </View>
          <View style={styles.billingColumn}>
            <Text style={styles.sectionTitle}>Ship To</Text>
            <Text style={styles.billingInfo}>
              {invoice.property_name}{'\n'}
              Property Address{'\n'}
              City, State 00000
            </Text>
          </View>
        </View>

        {/* Invoice Details */}
        <View style={styles.invoiceDetails}>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Invoice Date:</Text>
            <Text style={styles.detailValue}>{format(invoiceDate, 'MMM dd, yyyy')}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Due Date:</Text>
            <Text style={styles.detailValue}>{format(dueDate, 'MMM dd, yyyy')}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Payment Terms:</Text>
            <Text style={styles.detailValue}>Net 30</Text>
          </View>
          {isOverdue && (
            <View style={styles.detailsRow}>
              <Text style={styles.detailLabel}>Days Overdue:</Text>
              <Text style={[styles.detailValue, { color: '#EA5455', fontWeight: 'bold' }]}>
                {invoice.days_overdue} days
              </Text>
            </View>
          )}
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.descriptionCol}>Description</Text>
            <Text style={styles.quantityCol}>Qty</Text>
            <Text style={styles.rateCol}>Rate</Text>
            <Text style={styles.amountCol}>Amount</Text>
          </View>
          
          {lineItems.map((item, index) => (
            <View key={index} style={index % 2 === 1 ? [styles.tableRow, styles.tableRowAlt] : styles.tableRow}>
              <Text style={styles.descriptionCol}>{item.description}</Text>
              <Text style={styles.quantityCol}>{item.quantity}</Text>
              <Text style={styles.rateCol}>{formatCurrency(item.rate, invoice.currency)}</Text>
              <Text style={styles.amountCol}>{formatCurrency(item.amount, invoice.currency)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>{formatCurrency(subtotal, invoice.currency)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax (8%):</Text>
            <Text style={styles.totalValue}>{formatCurrency(taxAmount, invoice.currency)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Total:</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(total, invoice.currency)}</Text>
          </View>
        </View>

        {/* Notes */}
        {invoice.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.notesTitle}>Notes</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        )}

        {/* Payment Instructions */}
        <View style={styles.notesSection}>
          <Text style={styles.notesTitle}>Payment Instructions</Text>
          <Text style={styles.notesText}>
            Please make payment within 30 days of invoice date. {'\n'}
            Late payments may be subject to a 1.5% monthly service charge. {'\n'}
            Thank you for your business!
          </Text>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          {COMPANY_INFO.name} • {COMPANY_INFO.taxId} • Generated on {format(new Date(), 'MMM dd, yyyy')}
        </Text>
      </Page>
    </Document>
  );
};

// Export function to generate and download PDF
export const generateInvoicePDF = async (invoice: Invoice) => {
  try {
    const doc = <InvoicePDFDocument invoice={invoice} />;
    const asPdf = pdf(doc);
    const blob = await asPdf.toBlob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice-${invoice.invoice_number}.pdf`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};

// Export function to generate PDF blob (for preview or email)
export const generateInvoicePDFBlob = async (invoice: Invoice): Promise<Blob | null> => {
  try {
    const doc = <InvoicePDFDocument invoice={invoice} />;
    const asPdf = pdf(doc);
    const blob = await asPdf.toBlob();
    return blob;
  } catch (error) {
    console.error('Error generating PDF blob:', error);
    return null;
  }
};

export default InvoicePDFDocument; 