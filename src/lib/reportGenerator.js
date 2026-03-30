import { calcFarm } from './calculations';
import { fmt } from './formatters';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const generateReport = (farm, type, format) => {
  const result = calcFarm(farm);
  
  if (format === 'pdf') {
    return generatePDF(farm, result, type);
  } else if (format === 'csv') {
    return generateCSV(farm, result, type);
  } else if (format === 'excel') {
    return generateExcel(farm, result, type);
  }
};

const generateReportCode = (type) => {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `FPS-${type.toUpperCase()}-${date}-${random}`;
};

const generatePDF = (farm, result, type) => {
  const doc = new jsPDF();
  const reportCode = generateReportCode(type);
  const title = getReportTitle(type, farm.name || 'My Farm');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title, 14, 20);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(`Report Code: ${reportCode}`, 14, 26);
  doc.setTextColor(0);
  
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 32);
  doc.text(`Season: ${farm.season || 'Current'}`, 14, 37);
  doc.text(`Region: ${farm.region || '—'}`, 14, 42);
  
  let startY = 52;
  // ... rest of the content ...

  if (type === 'summary') {
    const tableData = [
      ['Total Farm Revenue', fmt(result.farm.totalRevenue)],
      ['Total Farm Costs', fmt(result.farm.totalCosts)],
      ['Net Farm Profit', fmt(result.farm.totalProfit)],
      ['Total Animals Sold', result.farm.totalAnimals.toString()],
    ];

    doc.autoTable({
      startY,
      head: [['Metric', 'Value (N$)']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [45, 74, 30] }, 
    });
    startY = doc.lastAutoTable.finalY + 10;

    // --- Enterprise Chart ---
    const entLabels = ['sheep', 'goat', 'cattle'].filter(e => farm.livestock[e]?.enabled);
    const entProfits = entLabels.map(e => result[e].netProfit);
    const maxProfit = Math.max(...entProfits, 10000);
    
    doc.setFontSize(10);
    doc.text('Profitability Comparison (N$)', 14, startY);
    startY += 5;
    
    entLabels.forEach((label, i) => {
      const barWidth = (result[label].netProfit / maxProfit) * 100;
      doc.setFillColor(label === 'sheep' ? 21 : (label === 'goat' ? 106 : 191), 101, label === 'sheep' ? 192 : (label === 'goat' ? 154 : 12));
      doc.rect(14, startY, Math.max(barWidth, 2), 6, 'F');
      doc.text(`${label.toUpperCase()}: ${fmt(result[label].netProfit)}`, 14, startY + 11);
      startY += 15;
    });
    startY += 5;

    const entData = entLabels.map(e => {
        const data = result[e];
        return [
          e.charAt(0).toUpperCase() + e.slice(1),
          fmt(data.totalRevenue),
          fmt(data.totalCosts),
          fmt(data.grossMargin),
          fmt(data.netProfit),
          `${(data.netMarginPct * 100).toFixed(1)}%`
        ];
      });

    doc.autoTable({
      startY,
      head: [['Enterprise', 'Revenues', 'Total Costs', 'Gross Margin', 'Net Profit', 'Margin %']],
      body: entData,
      theme: 'grid',
      headStyles: { fillColor: [45, 74, 30] },
    });
  }

  if (type === 'pnl') {
    ['sheep', 'goat', 'cattle'].forEach(ent => {
      if (farm.livestock[ent]?.enabled) {
        const data = result[ent];
        const ls = farm.livestock[ent];
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`${ent.charAt(0).toUpperCase() + ent.slice(1)} Profit & Loss`, 14, startY);
        startY += 8;

        const pnlRows = [
          ['REVENUE', ''],
          ['  Livestock Sales', fmt(data.meatRevenue)],
          ['  Other Income', fmt(data.additionalRevenue)],
          ['TOTAL REVENUE', fmt(data.totalRevenue)],
          ['', ''],
          ['DIRECT COSTS', ''],
          ['  Feed & Nutrition', fmt(ls.costs.feed)],
          ['  VET & Medicine', fmt(ls.costs.vet)],
          ['  Labour', fmt(ls.costs.labour)],
          ['  Purchases', fmt(ls.purchases.reduce((a,b) => a + b.totalValue, 0))],
          ['  Other', fmt((ls.costs.dipping || 0) + (ls.costs.shearing || 0) + (ls.costs.other || 0))],
          ['TOTAL DIRECT COSTS', fmt(data.directCosts)],
          ['', ''],
          ['GROSS MARGIN', fmt(data.grossMargin)],
          ['', ''],
          ['OVERHEADS (Allocated)', ''],
          ['  Fixed Costs Allocation', fmt(data.allocatedFixed)],
          ['TOTAL OVERHEADS', fmt(data.allocatedFixed)],
          ['', ''],
          ['NET ENTERPRISE PROFIT', fmt(data.netProfit)]
        ];

        doc.autoTable({
          startY,
          head: [['Item', 'Amount (N$)']],
          body: pnlRows,
          theme: 'plain',
          headStyles: { fillColor: [45, 74, 30], textColor: [255, 255, 255] },
          styles: { fontSize: 9 },
          didParseCell: (cellData) => {
            if (['TOTAL REVENUE', 'TOTAL DIRECT COSTS', 'GROSS MARGIN', 'NET ENTERPRISE PROFIT', 'TOTAL OVERHEADS', 'REVENUE', 'DIRECT COSTS', 'MARGIN', 'OVERHEADS'].includes(cellData.cell.text[0])) {
                cellData.cell.styles.fontStyle = 'bold';
            }
          }
        });
        startY = doc.lastAutoTable.finalY + 15;
        if (startY > 250) { doc.addPage(); startY = 20; }
      }
    });
  }

  if (type === 'livestock') {
    ['sheep', 'goat', 'cattle'].forEach(ent => {
      if (farm.livestock[ent]?.enabled) {
        const calcData = result[ent];
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`${ent.charAt(0).toUpperCase() + ent.slice(1)} Inventory & Projections`, 14, startY);
        startY += 8;
        
        const invRows = [
          ['Total Breeding Females', calcData.totalBreedingFemales.toString()],
          ['Projected Offspring (Year)', calcData.totalOffspring.toString()],
          ['Projected Mortality', (calcData.totalOffspring * (1 - farm.livestock[ent].survivalRate)).toFixed(0)],
          ['Proposed Sales (Turnoff)', calcData.animalsSold.toString()]
        ];

        doc.autoTable({
          startY,
          head: [['Inventory Metric', 'Value']],
          body: invRows,
          theme: 'grid',
          headStyles: { fillColor: [45, 74, 30] },
        });
        startY = doc.lastAutoTable.finalY + 10;

        const groupData = farm.livestock[ent].breeds.map(b => [
          b.name, 
          b.count.toString(), 
          (b.count * b.reproRate).toFixed(0),
          (b.count * b.reproRate * farm.livestock[ent].survivalRate * farm.livestock[ent].offtakeRate).toFixed(0)
        ]);

        doc.autoTable({
          startY,
          head: [['Breed Name', 'Females', 'Proj. Offspring', 'Proj. Sales']],
          body: groupData,
          theme: 'striped',
          headStyles: { fillColor: [80, 80, 80] },
        });
        startY = doc.lastAutoTable.finalY + 15;
        if (startY > 250) { doc.addPage(); startY = 20; }
      }
    });
  }

  if (type === 'cashflow') {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Annual Cashflow Projection', 14, startY);
    startY += 10;

    const cashRows = farm.cashflow.map(m => {
      const rec = Object.values(m.receipts || {}).reduce((a, b) => a + Number(b || 0), 0);
      const pay = Object.values(m.payments || {}).reduce((a, b) => a + Number(b || 0), 0);
      return [m.month, fmt(rec), fmt(pay), fmt(rec - pay)];
    });

    doc.autoTable({
      startY,
      head: [['Month', 'Receipts', 'Payments', 'Net Flow']],
      body: cashRows,
      theme: 'grid',
      headStyles: { fillColor: [45, 74, 30] },
    });
  }

  if (type === 'sales') {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Sales Register', 14, startY);
    startY += 10;

    const saleData = farm.sales.map(s => [
      new Date(s.date).toLocaleDateString(),
      s.enterprise.charAt(0).toUpperCase() + s.enterprise.slice(1),
      s.buyer || '—',
      s.headCount.toString(),
      s.avgWeightKg ? `${s.avgWeightKg}kg` : '—',
      fmt(s.pricePerKg || 0),
      fmt(s.totalAmount)
    ]);

    doc.autoTable({
      startY,
      head: [['Date', 'Enterprise', 'Buyer', 'Head', 'Avg Wt', 'Price/kg', 'Total Amount']],
      body: saleData,
      theme: 'grid',
      headStyles: { fillColor: [45, 74, 30] },
      styles: { fontSize: 8 }
    });
  }

  const dt = new Date().toISOString().split('T')[0];
  doc.save(`${(farm.name || 'Farm').replace(/\s+/g, '_')}_${reportCode}.pdf`);
  return true;
};

const generateCSV = (farm, result, type) => {
  let rows = [];
  
  if (type === 'summary') {
    rows.push(["Farm Executive Summary"]);
    rows.push(["Generated", new Date().toLocaleDateString()]);
    rows.push([]);
    rows.push(["Metric", "Value"]);
    rows.push(["Total Farm Revenue", result.farm.totalRevenue]);
    rows.push(["Total Farm Costs", result.farm.totalCosts]);
    rows.push(["Net Farm Profit", result.farm.totalProfit]);
    rows.push(["Total Animals Sold", result.farm.totalAnimals]);
    rows.push([]);
    rows.push(["Enterprise Summary"]);
    rows.push(["Enterprise", "Revenues", "Total Costs", "Gross Margin", "Net Profit", "Margin %"]);
    
    ['sheep', 'goat', 'cattle'].forEach(e => {
        if (farm.livestock[e]?.enabled) {
            const data = result[e];
            rows.push([e, data.totalRevenue, data.totalCosts, data.grossMargin, data.netProfit, (data.netMarginPct * 100).toFixed(1) + "%"]);
        }
    });
  } else if (type === 'pnl') {
      ['sheep', 'goat', 'cattle'].forEach(ent => {
        if (farm.livestock[ent]?.enabled) {
            const data = result[ent];
            const ls = farm.livestock[ent];
            rows.push([`${ent.toUpperCase()} PROFIT & LOSS`]);
            rows.push(["Category", "Item", "Amount"]);
            rows.push(["REVENUE", "Livestock Sales", data.totalRevenue]);
            rows.push(["", "TOTAL REVENUE", data.totalRevenue]);
            rows.push(["COSTS", "Feed & Nutrition", Number(ls.costs.feed) * data.animalsSold]);
            rows.push(["", "VET & Health", Number(ls.costs.vet) * data.animalsSold]);
            rows.push(["", "Labour", Number(ls.costs.labour) * data.animalsSold]);
            rows.push(["", "Other Direct", ((Number(ls.costs.dipping) || 0) + (Number(ls.costs.shearing) || 0) + (Number(ls.costs.other) || 0)) * data.animalsSold]);
            rows.push(["", "TOTAL DIRECT COSTS", data.totalCosts]);
            rows.push(["MARGIN", "GROSS MARGIN", data.grossMargin]);
            rows.push(["OVERHEADS", "Fixed Cost Allocation", data.allocatedFixed]);
            rows.push(["PROFIT", "NET ENTERPRISE PROFIT", data.netProfit]);
            rows.push([]);
        }
      });
  } else if (type === 'livestock') {
      rows.push(["Enterprise", "Metric", "Value"]);
      ['sheep', 'goat', 'cattle'].forEach(ent => {
        if (farm.livestock[ent]?.enabled) {
          const d = result[ent];
          rows.push([ent, "Total Females", d.totalFemales]);
          rows.push([ent, "Total Males", d.totalMales]);
          rows.push([ent, "Projected Offspring", d.totalOffspring]);
          rows.push([ent, "Projected Mortality", d.totalMortality]);
          rows.push([ent, "Animals Sold", d.animalsSold]);
          rows.push([]);
        }
      });
  } else if (type === 'cashflow') {
      rows.push(["Annual Cashflow Projection"]);
      rows.push(["Month", "Receipts", "Payments", "Net Flow"]);
      farm.cashflow.forEach(m => {
        const r = Object.values(m.receipts || {}).reduce((a, b) => a + Number(b || 0), 0);
        const p = Object.values(m.payments || {}).reduce((a, b) => a + Number(b || 0), 0);
        rows.push([m.month, r, p, r - p]);
      });
  } else if (type === 'sales') {
      rows.push(["Date", "Enterprise", "Buyer", "Head", "Avg Weight", "Price/kg", "Total Amount"]);
      farm.sales.forEach(s => {
          rows.push([s.date, s.enterprise, s.buyer, s.headCount, s.avgWeightKg, s.pricePerKg, s.totalAmount]);
      });
  }

  const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
  downloadURI(encodeURI(csvContent), `${(farm.name || 'Farm').replace(/\s+/g, '_')}_${type}.csv`);
  return true;
};

const generateExcel = (farm, result, type) => {
  const wb = XLSX.utils.book_new();
  
  if (type === 'summary') {
    const summaryData = [
      ['Farm Executive Summary'],
      ['Generated', new Date().toLocaleDateString()],
      [],
      ['Metric', 'Value'],
      ['Total Farm Revenue', result.farm.totalRevenue],
      ['Total Farm Costs', result.farm.totalCosts],
      ['Net Farm Profit', result.farm.totalProfit],
      ['Total Animals Sold', result.farm.totalAnimals],
      [],
      ['Enterprise Performance'],
      ['Enterprise', 'Revenues', 'Total Costs', 'Gross Margin', 'Net Profit', 'Margin %']
    ];
    
    ['sheep', 'goat', 'cattle'].forEach(e => {
        if (farm.livestock[e]?.enabled) {
            const data = result[e];
            summaryData.push([e, data.totalRevenue, data.totalCosts, data.grossMargin, data.netProfit, (data.netMarginPct * 100).toFixed(1) + "%"]);
        }
    });

    const ws1 = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, ws1, "Financial Summary");
  } else if (type === 'pnl') {
      ['sheep', 'goat', 'cattle'].forEach(ent => {
        if (farm.livestock[ent]?.enabled) {
            const data = result[ent];
            const ls = farm.livestock[ent];
            const pnlData = [
              [`${ent.toUpperCase()} PROFIT & LOSS`],
              ['Item', 'Amount'],
              ['REVENUE', ''],
              ['  Livestock Sales', data.totalRevenue],
              ['TOTAL REVENUE', data.totalRevenue],
              ['DIRECT COSTS', ''],
              ['  Feed & Nutrition', Number(ls.costs.feed) * data.animalsSold],
              ['  Vet & Health', Number(ls.costs.vet) * data.animalsSold],
              ['  Labour', Number(ls.costs.labour) * data.animalsSold],
              ['  Other Direct', ((Number(ls.costs.dipping) || 0) + (Number(ls.costs.shearing) || 0) + (Number(ls.costs.other) || 0)) * data.animalsSold],
              ['TOTAL DIRECT COSTS', data.totalCosts],
              ['GROSS MARGIN', data.grossMargin],
              ['OVERHEADS', ''],
              ['  Fixed Costs Allocation', data.allocatedFixed],
              ['TOTAL OVERHEADS', data.allocatedFixed],
              ['NET PROFIT', data.netProfit]
            ];
            const ws = XLSX.utils.aoa_to_sheet(pnlData);
            XLSX.utils.book_append_sheet(wb, ws, `${ent.charAt(0).toUpperCase() + ent.slice(1)} P&L`);
        }
      });
  } else if (type === 'livestock') {
    const lsRows = [['Enterprise', 'Metric', 'Value']];
     ['sheep', 'goat', 'cattle'].forEach(ent => {
        if (farm.livestock[ent]?.enabled) {
          const d = result[ent];
          lsRows.push([ent, "Total Breeding Females", d.totalFemales]);
          lsRows.push([ent, "Current Breeding Males", d.totalMales]);
          lsRows.push([ent, "Projected Offspring", d.totalOffspring]);
          lsRows.push([ent, "Projected Mortality", d.totalMortality]);
          lsRows.push([ent, "Proposed Turnoff (Sales)", d.animalsSold]);
          lsRows.push([]);
        }
      });
      const ws = XLSX.utils.aoa_to_sheet(lsRows);
      XLSX.utils.book_append_sheet(wb, ws, "Livestock Projections");
  } else if (type === 'cashflow') {
      const cashData = [['Month', 'Receipts', 'Payments', 'Net Cashflow']];
      farm.cashflow.forEach(m => {
        const r = Object.values(m.receipts || {}).reduce((a, b) => a + Number(b || 0), 0);
        const p = Object.values(m.payments || {}).reduce((a, b) => a + Number(b || 0), 0);
        cashData.push([m.month, r, p, r - p]);
      });
      const ws = XLSX.utils.aoa_to_sheet(cashData);
      XLSX.utils.book_append_sheet(wb, ws, "Cashflow Projection");
  } else if (type === 'sales') {
      const saleData = [['Date', 'Enterprise', 'Buyer', 'Head', 'Avg Weight', 'Price/kg', 'Total Amount']];
      farm.sales.forEach(s => {
          saleData.push([s.date, s.enterprise, s.buyer, s.headCount, s.avgWeightKg, s.pricePerKg, s.totalAmount]);
      });
      const ws = XLSX.utils.aoa_to_sheet(saleData);
      XLSX.utils.book_append_sheet(wb, ws, "Sales History");
  }

  const dt = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `${(farm.name || 'Farm').replace(/\s+/g, '_')}_${type}_${dt}.xlsx`);
  return true;
};

const getReportTitle = (type, farmName) => {
  const map = {
    summary: 'Executive Farm Summary',
    pnl: 'Detailed Profit & Loss',
    livestock: 'Livestock Inventory Report',
    cashflow: 'Annual Cashflow Statement',
    sales: 'Sales Register Report'
  };
  return `${farmName} - ${map[type] || 'Report'}`;
};

const downloadURI = (uri, name) => {
  const link = document.createElement("a");
  link.download = name;
  link.href = uri;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

