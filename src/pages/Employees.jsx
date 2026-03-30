import React, { useState, useMemo } from 'react';
import { useFarm } from '../context/FarmContext';
import { fmt } from '../lib/formatters';
import { Trash2, Plus, Users, Wallet, Calendar } from 'lucide-react';
import Modal from '../components/ui/Modal';

const ROLES = [
  'Farm Manager',
  'Farmhand',
  'Shepherd',
  'Herdsman',
  'Driver',
  'Guard / Security',
  'Domestic Worker',
  'Other',
];

const InputField = ({ label, value, onChange, type = 'text', hint, placeholder, prefix }) => (
  <div className="flex flex-col mb-4">
    <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-text-3 text-sm">{prefix}</span>}
      <input
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-earth/20 focus:border-earth text-app-text ${prefix ? 'pl-10' : ''}`}
      />
    </div>
    {hint && <span className="text-[10px] text-app-text-3 mt-1.5">{hint}</span>}
  </div>
);

export default function Employees() {
  const { farm, setFarm } = useFarm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('Farmhand');
  const [empCustomRole, setEmpCustomRole] = useState('');
  const [empStartDate, setEmpStartDate] = useState('');
  const [empSalary, setEmpSalary] = useState('');
  const [empNotes, setEmpNotes] = useState('');

  const employees = farm.employees || [];

  const totals = useMemo(() => {
    const monthly = employees.reduce((sum, e) => sum + (e.monthlySalary || 0), 0);
    return { monthly, annual: monthly * 12 };
  }, [employees]);

  const saveEmployee = () => {
    if (!empName.trim() || !empSalary) return;
    const role = empRole === 'Other' ? (empCustomRole.trim() || 'Other') : empRole;
    setFarm(prev => ({
      ...prev,
      employees: [
        ...(prev.employees || []),
        {
          id: crypto.randomUUID(),
          name: empName.trim(),
          role,
          startDate: empStartDate,
          monthlySalary: Number(empSalary),
          notes: empNotes,
          addedAt: new Date().toISOString()
        }
      ]
    }));
    setIsModalOpen(false);
    setEmpName(''); setEmpRole('Farmhand'); setEmpCustomRole('');
    setEmpStartDate(''); setEmpSalary(''); setEmpNotes('');
  };

  const removeEmployee = (id) => {
    setFarm(prev => ({ ...prev, employees: (prev.employees || []).filter(e => e.id !== id) }));
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-playfair text-2xl lg:text-3xl font-bold text-earth">Employee Salaries</h1>
          <p className="text-app-text-3 text-sm mt-1">Manage farm staff and payroll records.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-earth text-white text-sm font-bold rounded-lg hover:bg-earth-mid transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
          <div className="bg-earth px-4 py-2">
            <span className="text-xs font-bold text-white/80 uppercase tracking-wider">Total Employees</span>
          </div>
          <div className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-earth/10 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-earth" />
            </div>
            <div>
              <p className="font-mono font-bold text-3xl text-earth">{employees.length}</p>
              <p className="text-xs text-app-text-3">staff on record</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
          <div className="bg-[#1565C0] px-4 py-2">
            <span className="text-xs font-bold text-white/80 uppercase tracking-wider">Monthly Payroll</span>
          </div>
          <div className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <Wallet className="w-6 h-6 text-[#1565C0]" />
            </div>
            <div>
              <p className="font-mono font-bold text-2xl text-[#1565C0]">{fmt(totals.monthly)}</p>
              <p className="text-xs text-app-text-3">per month</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
          <div className="bg-[#BF360C] px-4 py-2">
            <span className="text-xs font-bold text-white/80 uppercase tracking-wider">Annual Payroll</span>
          </div>
          <div className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#BF360C]" />
            </div>
            <div>
              <p className="font-mono font-bold text-2xl text-[#BF360C]">{fmt(totals.annual)}</p>
              <p className="text-xs text-app-text-3">per year</p>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-xl border border-app-border shadow-sm overflow-hidden">
        <div className="bg-sand/30 px-6 py-4 border-b border-app-border">
          <h3 className="font-playfair text-lg font-bold text-earth flex items-center gap-2">
            <Users className="w-5 h-5" /> Staff Directory
          </h3>
        </div>
        <div className="overflow-x-auto">
          {employees.length === 0 ? (
            <div className="p-16 text-center text-app-text-3">
              <Users className="w-10 h-10 text-app-border mx-auto mb-3" />
              <p className="font-medium text-app-text-2">No employees recorded yet.</p>
              <p className="text-sm mt-1">Click "Add Employee" to start building your payroll.</p>
            </div>
          ) : (
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="bg-sand/10 border-b border-app-border text-xs uppercase tracking-wider text-app-text-3">
                  <th className="px-6 py-3 font-bold">Name</th>
                  <th className="px-6 py-3 font-bold">Role</th>
                  <th className="px-6 py-3 font-bold">Start Date</th>
                  <th className="px-6 py-3 font-bold text-right">Monthly Salary</th>
                  <th className="px-6 py-3 font-bold text-right">Annual Total</th>
                  <th className="px-6 py-3 font-bold">Notes</th>
                  <th className="px-6 py-3 w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-app-border text-sm">
                {employees.map(e => (
                  <tr key={e.id} className="hover:bg-sand/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-app-text">{e.name}</td>
                    <td className="px-6 py-4">
                      <span className="bg-earth/10 text-earth text-xs font-bold px-2 py-1 rounded-full">{e.role}</span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-app-text-2">{e.startDate || '—'}</td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-earth">{fmt(e.monthlySalary)}</td>
                    <td className="px-6 py-4 text-right font-mono text-app-text-2">{fmt(e.monthlySalary * 12)}</td>
                    <td className="px-6 py-4 text-app-text-3 text-xs max-w-[150px] truncate">{e.notes || '—'}</td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => removeEmployee(e.id)} className="text-rust hover:text-rust/70 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              {/* Totals Footer */}
              <tfoot>
                <tr className="bg-earth/5 border-t-2 border-earth/20">
                  <td colSpan={3} className="px-6 py-4 font-bold text-app-text uppercase tracking-widest text-xs">
                    Total Payroll ({employees.length} staff)
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-rust text-base">{fmt(totals.monthly)}</td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-rust text-base">{fmt(totals.annual)}</td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Employee">
        <div className="space-y-1">
          <InputField label="Full Name *" value={empName} onChange={e => setEmpName(e.target.value)} placeholder="e.g. John Doe" />
          <div className="flex flex-col mb-4">
            <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider">Role *</label>
            <select
              value={empRole}
              onChange={e => setEmpRole(e.target.value)}
              className="w-full bg-sand/30 border border-app-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-earth text-app-text"
            >
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {empRole === 'Other' && (
            <InputField label="Specify Role" value={empCustomRole} onChange={e => setEmpCustomRole(e.target.value)} placeholder="Enter custom role…" />
          )}
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Start Date" type="date" value={empStartDate} onChange={e => setEmpStartDate(e.target.value)} />
            <InputField
              label="Monthly Salary *"
              type="number"
              prefix="N$"
              value={empSalary}
              onChange={e => setEmpSalary(e.target.value)}
              hint="Gross monthly amount"
            />
          </div>
          <InputField label="Notes" value={empNotes} onChange={e => setEmpNotes(e.target.value)} placeholder="e.g. part-time, seasonal…" />
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-app-text-2">Cancel</button>
            <button onClick={saveEmployee} className="px-6 py-2 bg-earth text-white text-sm font-bold rounded-lg shadow-sm hover:bg-earth-mid transition-colors">
              Save Employee
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
