
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { PassportData } from '../types';

export const exportToExcel = (data: PassportData[]) => {
  const worksheet = XLSX.utils.json_to_sheet(data.map(item => ({
    'First Name': item.firstName,
    'Last Name': item.lastName,
    'DOB': item.dateOfBirth,
    'Passport No': item.passportNumber,
    'Expiry': item.expiryDate,
    'Nationality': item.nationality
  })));
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Passports");
  XLSX.writeFile(workbook, `Passports_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPDF = (data: PassportData[]) => {
  const doc = new jsPDF('landscape'); // Landscape orientation fits more columns
  
  // Add Title
  doc.setFontSize(22);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text("Passport Verification Report", 14, 20);
  
  // Add Subtitle/Meta
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Total Records: ${data.length} | Generated on: ${new Date().toLocaleString()}`, 14, 28);
  
  // Create Table with specific column order: First Name, Last Name, DOB, Passport No, Expiry, Nationality
  autoTable(doc, {
    startY: 35,
    head: [['First Name', 'Last Name', 'DOB', 'Passport No', 'Expiry', 'Nationality']],
    body: data.map(p => [
      p.firstName,
      p.lastName,
      p.dateOfBirth,
      p.passportNumber,
      p.expiryDate,
      p.nationality
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235], // blue-600
      textColor: 255,
      fontSize: 10,
      fontStyle: 'bold',
      halign: 'left'
    },
    bodyStyles: {
      fontSize: 9,
      textColor: 51,
      cellPadding: 4
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252] // slate-50
    },
    margin: { top: 35 },
    didDrawPage: (data) => {
      // Footer: Page Numbering
      const str = 'Page ' + doc.internal.getNumberOfPages();
      doc.setFontSize(9);
      const pageSize = doc.internal.pageSize;
      const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight();
      doc.text(str, data.settings.margin.left, pageHeight - 10);
    }
  });
  
  doc.save(`Passport_Data_Export_${new Date().getTime()}.pdf`);
};
