import React from 'react';

const AttentionItem = ({ icon, claim, status, risk, title, assignee, lastAction, settled, amount }: any) => (
  <div className="flex items-start p-4 border-b last:border-b-0">
    <div className="flex-shrink-0">
      {icon}
    </div>
    <div className="flex-grow ml-4">
      <div className="flex items-center">
        <span className="text-xs font-mono text-slate-500">{claim}</span>
        {status && <span className="ml-2 text-[10px] font-medium text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">{status}</span>}
        {risk && <span className="ml-2 text-[10px] font-medium text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full flex items-center"><span className="mr-1.5">🚨</span>{risk}</span>}
      </div>
      <h3 className="font-medium text-sm text-slate-800">{title}</h3>
      <p className="text-xs text-slate-500">
        {assignee} &bull; Last action: {lastAction}
      </p>
    </div>
    <div className="flex-shrink-0 self-center">
      {settled ? (
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Settled</span>
      ) : (
        <span className="text-gray-400">&rarr;</span>
      )}
    </div>
  </div>
);

const WindshieldItem = ({ title, approvedBy, amount }: any) => (
    <div className="flex items-start p-4 border-b last:border-b-0">
      <div className="flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
        </div>
      </div>
      <div className="flex-grow ml-4">
        <h3 className="font-medium text-sm text-slate-800">{title}</h3>
        <p className="text-xs text-slate-500">
            {approvedBy} &bull; Paid ${amount}
        </p>
      </div>
      <div className="flex-shrink-0 self-center">
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Settled</span>
      </div>
    </div>
  );

const PriorityAttention = ({ queue, onViewQueue }: any) => {
  const items = [
    {
      icon: <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center"><span className="text-blue-500 text-xl">⚡️</span></div>,
      claim: 'CLM-2024-8901',
      status: 'Evaluation',
      title: '2021 2021 Tesla Model 3 - Rear-ended while st...',
      assignee: 'Sarah Jenk...',
      lastAction: 'Awaiting Adjuster Appr...'
    },
    {
      icon: <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center"><span className="text-red-500 text-xl">⚠️</span></div>,
      claim: 'CLM-2024-8902',
      status: 'Investigation',
      risk: 'Fraud Risk: High',
      title: '2019 2019 Ford Explorer - Swerved to avoid de...',
      assignee: 'Michael C...',
      lastAction: 'SIU Referral Recomme...'
    }
  ];

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          Priority Attention Required
        </h3>
        <button onClick={onViewQueue} className="text-xs font-medium text-sky-600 hover:text-sky-800 transition-colors">
          View All Queue &rarr;
        </button>
      </div>
      <div className="space-y-2 flex-grow">
        {items.map((item, index) => <AttentionItem key={index} {...item} />)}
        <WindshieldItem 
            title="Windshield Crack Repair"
            approvedBy="Auto-Approved by Agent"
            amount="350.00"
        />
      </div>
    </div>
  );
};

export default PriorityAttention;