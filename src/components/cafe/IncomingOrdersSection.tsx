import React, { useState } from 'react';
import { Check, X, ChefHat, PackageCheck, CheckCircle2 } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { formatRelativeTimestamp } from '../../utils/timeFormat';

interface IncomingOrdersSectionProps {
  cafeId: string;
  cafeName: string;
  orders: Order[];
  nowMs?: number;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

export const IncomingOrdersSection: React.FC<IncomingOrdersSectionProps> = ({
  cafeId,
  cafeName,
  orders,
  nowMs,
  onUpdateOrderStatus,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  const cafeOrders = orders.filter((o) => {
    if (o.cafeId !== cafeId) return false;
    if (statusFilter === 'active') return o.status !== 'Completed' && o.status !== 'Rejected';
    if (statusFilter === 'completed') return o.status === 'Completed' || o.status === 'Rejected';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1C1917]">Incoming Orders — {cafeName}</h2>
          <p className="text-xs text-[#57534E]">
            Student identities are anonymised (e.g., STU-4082). Simulated delivery &amp; pickup status updates sync to Student My Orders.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-[#E8E5DF] rounded-xl self-start">
          {(
            [
              { key: 'all', label: 'All Orders' },
              { key: 'active', label: 'Active Queue' },
              { key: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                statusFilter === tab.key
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {cafeOrders.length === 0 ? (
        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-[#1C1917]">
            No orders in this queue for {cafeName} yet.
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            Switch to Student mode to place a simulated order, or view another cafe above.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E8E5DF] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E5DF] bg-[#FAF9F6] text-xs font-semibold text-[#57534E]">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Items & Qty</th>
                  <th className="py-3 px-4">Student ID (Anon)</th>
                  <th className="py-3 px-4">Order Time</th>
                  <th className="py-3 px-4">Fulfilment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFE9] text-xs">
                {cafeOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#1C1917] whitespace-nowrap">
                      #{order.id}
                      {order.source === 'kiosk' && (
                        <span className="block text-[10px] font-sans text-[#FC8019]">Kiosk</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#1C1917]">
                      {order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                      <span className="block text-[11px] text-[#78716C] tabular-nums">
                        Total ₹{order.total}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#57534E] whitespace-nowrap">
                      {order.studentDemoId}
                    </td>
                    <td className="py-3.5 px-4 text-[#57534E] whitespace-nowrap">
                      {formatRelativeTimestamp(order.createdAt, nowMs)}
                    </td>
                    <td className="py-3.5 px-4 text-[#1C1917] whitespace-nowrap">
                      {order.fulfilmentMethod}
                      <span className="block text-[11px] text-[#78716C]">
                        {order.fulfilmentSlot}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                      <span
                        className={
                          order.status === 'Completed'
                            ? 'text-[#15803D]'
                            : order.status === 'Rejected'
                            ? 'text-[#B91C1C]'
                            : 'text-[#FC8019]'
                        }
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {order.status === 'Order placed' && (
                          <>
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'Cafe accepted')}
                              className="px-2.5 py-1.5 rounded-lg bg-[#15803D] text-white font-semibold inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Accept
                            </button>
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'Rejected')}
                              className="px-2.5 py-1.5 rounded-lg border border-[#E8E5DF] text-[#B91C1C] font-semibold inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </>
                        )}
                        {order.status === 'Cafe accepted' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Preparing food')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FC8019] text-white font-semibold inline-flex items-center gap-1"
                          >
                            <ChefHat className="w-3.5 h-3.5" />
                            Mark Preparing
                          </button>
                        )}
                        {order.status === 'Preparing food' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Ready')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1C1917] text-white font-semibold inline-flex items-center gap-1"
                          >
                            <PackageCheck className="w-3.5 h-3.5" />
                            Mark Ready
                          </button>
                        )}
                        {order.status === 'Ready' && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'Completed')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#15803D] text-white font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Completed
                          </button>
                        )}
                        {(order.status === 'Completed' || order.status === 'Rejected') && (
                          <span className="text-[#78716C]">Archived</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
