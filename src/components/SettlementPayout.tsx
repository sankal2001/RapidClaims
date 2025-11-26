import React from 'react';
import { CheckCircle2, TrendingUp } from 'lucide-react';

const SettlementItem = ({ name, claimId, amount, approvedBy }: { name: string, claimId: string, amount: string, approvedBy: string }) => (
    <div className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors">
        <div>
            <p className="font-medium text-slate-800 text-sm">{name}</p>
            <p className="text-xs text-slate-500">{claimId} &bull; Approved by {approvedBy}</p>
        </div>
        <div className="text-right">
            <p className="font-semibold text-emerald-600 text-sm">${amount}</p>
            <p className="text-xs text-slate-400">Paid Out</p>
        </div>
    </div>
);

const SettlementPayout = () => {
    const settlements = [
        { name: 'Michael C...', claimId: 'CLM-2024-8722', amount: '8,450.00', approvedBy: 'Auto-Agent' },
        { name: 'Sarah Jenk...', claimId: 'CLM-2024-8721', amount: '12,200.00', approvedBy: 'Adjuster' },
        { name: 'Emily R...', claimId: 'CLM-2024-8720', amount: '500.00', approvedBy: 'Auto-Agent' },
        { name: 'David L...', claimId: 'CLM-2024-8719', amount: '25,000.00', approvedBy: 'Manager' },
    ];
    
    return (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Recent Settlements & Payouts
                </h3>
                <button className="text-xs font-medium text-sky-600 hover:text-sky-800 transition-colors">
                    View All &rarr;
                </button>
            </div>
            <div className="space-y-2">
                {settlements.map((item, index) => <SettlementItem key={index} {...item} />)}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3 text-xs text-slate-500">
                <TrendingUp className="w-5 h-5 text-slate-400" />
                <div>
                    <span className="font-semibold text-slate-700">2.1% increase</span> in auto-settlements this week.
                </div>
            </div>
        </div>
    );
};

export default SettlementPayout;

export {};