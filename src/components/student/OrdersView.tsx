import React from 'react';
import { CheckCircle2, Clock, RotateCcw, ArrowRight } from 'lucide-react';
import { AppState, Order, OrderStatus } from '../../types';
import { formatRelativeTimestamp } from '../../utils/timeFormat';

interface OrdersViewProps {
  state: AppState;
  nowMs: number;
  onAdvanceOrderStatus: (orderId: string) => void;
  onReorder: (order: Order) => void;
}

const STAGES: OrderStatus[] = [
  'Order placed',
  'Cafe accepted',
  'Preparing food',
  'Ready',
  'Completed',
];

function getStageLabel(status: OrderStatus, method: Order['fulfilmentMethod']): string {
  if (status === 'Ready') {
    return method === 'Delivery' ? 'Out for delivery' : 'Ready for pickup';
  }
  return status;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  state,
  nowMs,
  onAdvanceOrderStatus,
  onReorder,
}) => {
  const myOrders = state.orders.filter(
    (o) => o.studentDemoId === state.profile.studentDemoId || o.source === 'kiosk'
  );

  const activeOrders = myOrders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Rejected'
  );
  const pastOrders = myOrders.filter(
    (o) => o.status === 'Completed' || o.status === 'Rejected'
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="pt-2">
        <p className="text-xs font-medium text-[#FC8019]">
          Simulated Delivery &amp; Pickup Status Tracking · Synced with Cafe Partner Demo
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight mt-0.5">
          My Campus Orders
        </h1>
      </div>

      {/* Active Orders */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#1C1917]">
          Active Orders ({activeOrders.length})
        </h2>

        {activeOrders.length === 0 ? (
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-8 text-center">
            <Clock className="w-9 h-9 text-[#D6D3CD] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#1C1917]">No active orders right now</p>
            <p className="text-xs text-[#57534E] mt-1">
              Place a simulated order from SmartPick, Campus Collective, or Explore Cafes to track it live here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {activeOrders.map((order) => {
              const currentIdx = STAGES.indexOf(order.status);
              return (
                <article
                  key={order.id}
                  className="bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F2EFE9]">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#78716C]">
                        <span className="font-mono font-semibold text-[#1C1917]">#{order.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimestamp(order.createdAt, nowMs)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{order.fulfilmentMethod} ({order.fulfilmentSlot})</span>
                        <span aria-hidden="true">·</span>
                        <span>Est. {order.estimatedMinutes} mins</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1C1917] mt-1">
                        {order.cafeName}
                      </h3>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-xs text-[#78716C]">Total (Demo)</p>
                        <p className="text-lg font-bold text-[#1C1917] tabular-nums">
                          ₹{order.total}
                        </p>
                      </div>
                      <button
                        onClick={() => onAdvanceOrderStatus(order.id)}
                        className="px-4 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-xl hover:bg-[#FC8019] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        Simulate Next Stage
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 5-Stage Timeline */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {STAGES.map((stage, idx) => {
                      const done = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div
                          key={stage}
                          className={`p-3 rounded-xl border text-xs ${
                            isCurrent
                              ? 'bg-[#FFF4EB] border-[#FC8019] text-[#1C1917]'
                              : done
                              ? 'bg-[#F0FDF4] border-[#15803D]/25 text-[#15803D]'
                              : 'bg-[#FAF9F6] border-[#E8E5DF] text-[#78716C]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-[11px] tabular-nums">0{idx + 1}</span>
                            {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                          <p className="font-semibold leading-snug">
                            {getStageLabel(stage, order.fulfilmentMethod)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Order History */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#1C1917]">
          Order History ({pastOrders.length})
        </h2>

        {pastOrders.length === 0 ? (
          <p className="text-sm text-[#78716C] bg-white border border-[#E8E5DF] rounded-2xl p-6">
            Completed orders will appear here.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pastOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-[#E8E5DF] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#78716C]">
                    <span className="font-mono font-semibold text-[#1C1917]">#{order.id}</span>
                    <span
                      className={`font-semibold ${
                        order.status === 'Rejected' ? 'text-[#B91C1C]' : 'text-[#15803D]'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1C1917] mt-1">{order.cafeName}</h3>
                  <p className="text-xs text-[#57534E] mt-1">
                    {order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F2EFE9]">
                  <div>
                    <span className="text-sm font-bold text-[#1C1917] tabular-nums">
                      ₹{order.total}
                    </span>
                    <span className="text-xs text-[#78716C] ml-2">
                      · {formatRelativeTimestamp(order.createdAt, nowMs)}
                    </span>
                  </div>
                  <button
                    onClick={() => onReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E8E5DF] rounded-lg hover:border-[#FC8019] text-[#1C1917]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reorder
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
