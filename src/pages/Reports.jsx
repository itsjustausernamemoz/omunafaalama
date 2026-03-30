import React, { useState } from 'react';
import { useFarm } from '../context/FarmContext';
import { generateReport } from '../lib/reportGenerator';
import { FileText, FileSpreadsheet, Download, FileJson } from 'lucide-react';
import toast from 'react-hot-toast';

const ReportCard = ({ title, description, type, isGenerating, onGenerate }) => (
  <div className="bg-white rounded-xl border border-app-border shadow-sm p-6 hover:shadow-md transition-shadow">
    <h3 className="font-playfair text-xl font-bold text-earth mb-2">{title}</h3>
    <p className="text-sm text-app-text-3 mb-6 min-h-[40px] leading-relaxed">
      {description}
    </p>
    
    <div className="flex gap-2">
      <button
        onClick={() => onGenerate(type, 'pdf')}
        disabled={isGenerating}
        className="flex-1 px-4 py-2.5 bg-earth-lt/10 text-earth font-bold text-sm rounded-lg hover:bg-earth hover:text-white transition-colors flex items-center justify-center gap-2 border border-earth/20"
      >
        <FileText className="w-4 h-4" /> PDF
      </button>
      <button
        onClick={() => onGenerate(type, 'excel')}
        disabled={isGenerating}
        className="flex-1 px-4 py-2.5 bg-[#2E7D32]/10 text-[#2E7D32] font-bold text-sm rounded-lg hover:bg-[#2E7D32] hover:text-white transition-colors flex items-center justify-center gap-2 border border-[#2E7D32]/20"
      >
        <FileSpreadsheet className="w-4 h-4" /> Excel
      </button>
      <button
        onClick={() => onGenerate(type, 'csv')}
        disabled={isGenerating}
        className="flex-1 px-4 py-2.5 bg-sand text-app-text-2 font-bold text-sm rounded-lg hover:bg-app-text-2 hover:text-white transition-colors flex items-center justify-center gap-2 border border-app-border"
      >
        <FileJson className="w-4 h-4" /> CSV
      </button>
    </div>
  </div>
);

export default function Reports() {
  const { farm } = useFarm();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (type, format) => {
    setIsGenerating(true);
    try {
      // Small timeout to allow UI to show loading state if complex report
      await new Promise(resolve => setTimeout(resolve, 300));
      generateReport(farm, type, format);
      toast.success(`${format.toUpperCase()} report generated`);
    } catch (err) {
      console.error(err);
      toast.error(`Failed to generate ${format.toUpperCase()} report`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="font-playfair text-3xl font-black text-earth mb-2">Reports Hub</h1>
        <p className="text-app-text-2">Generate formal financial statements and operational reports.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <ReportCard 
          title="Executive Summary" 
          description="High-level overview of farm profitability, KPIs, and enterprise gross margins."
          type="summary"
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
        />
        <ReportCard 
          title="Detailed Profit & Loss" 
          description="Comprehensive P&L statement breaking down all explicit costs and revenues per enterprise."
          type="pnl"
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
        />
        <ReportCard 
          title="Livestock Inventory" 
          description="Full breakdown of all breeding groups, stock counts, and projected turnoff."
          type="livestock"
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
        />
        <ReportCard 
          title="Cashflow Statement" 
          description="Month-by-month analysis of receipts, payments, and net position."
          type="cashflow"
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
        />
        <ReportCard 
          title="Sales Register" 
          description="Complete log of all recorded sales transactions across the season."
          type="sales"
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
        />
      </div>

      <div className="bg-sand/30 border border-gold/30 rounded-xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-earth-mid shrink-0">
          <Download className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-earth mb-1">Bank-Ready Documents</h4>
          <p className="text-sm text-app-text-2 leading-relaxed max-w-3xl">
            PDF reports are formatted cleanly and professionally, suitable for presenting to agricultural lenders,
             partners, or stakeholders. Excel exports provide raw unstructured data for custom modeling.
             Ensure your settings (Farm Details) are up to date before generating formal reports, as this information populates the report headers.
          </p>
        </div>
      </div>
    </div>
  );
}
