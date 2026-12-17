import React from 'react';
import { Users, CheckCircle2, Wallet, ShieldCheck, ArrowRight, Clock } from 'lucide-react';
import { AppState } from '../../types';

interface CampusCollectiveViewProps {
  state: AppState;
  onOpenCafe: (cafeId: string) => void;
}

export const CampusCollectiveView: React.FC<CampusCollectiveViewProps> = ({
  state,
  onOpenCafe,
}) => {
  const cafeMap = new Map(state.cafes.map((c) => [c.id, c]));

  const activeOffers = state.collectiveOffers.filter((o) => o.active && !o.completed);
  const completedOffers = state.collectiveOffers.filter((o) => o.completed);
  const totalWalletAvailable = state.rewardCredits
    .filter((r) => !r.redeemed)
    .reduce((sum, r) => sum + r.amount, 0);

  const collectiveOrdersCount = state.orders.filter((o) => o.collectiveOfferId).length;

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner */}
      <section className="bg-[#1C1917] text-white rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs font-semibold text-[#FC8019]">
            PERI Campus Collective · Aggregated Demand Rewards
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Order individually. Unlock campus rewards together.
          </h1>
          <p className="text-sm text-white/80 max-w-2xl leading-relaxed">
            No group carts, no inviting friends, and zero waiting. When enough students across PERI Campus order from a participating cafe during an offer window, everyone unlocks the reward automatically.
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs text-white/85">
            <span>· Independent individual checkout</span>
            <span>· Orders proceed immediately</span>
            <span>· Transparent fallback terms</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white/10 border border-white/15 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/75">Your Demo Reward Wallet</span>
            <Wallet className="w-4 h-4 text-[#FC8019]" />
          </div>
          <p className="text-3xl font-bold tabular-nums">₹{totalWalletAvailable}</p>
          <p className="text-xs text-white/75">
            Available to apply at checkout · {collectiveOrdersCount} collective orders participated
          </p>
        </div>
      </section>

      {/* Active Campus Collective Deals */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#1C1917]">Active Campus Collective Deals</h2>
            <p className="text-xs text-[#57534E]">
              Place an independent order below to advance the campus progress bar immediately.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeOffers.map((offer) => {
            const cafe = cafeMap.get(offer.cafeId);
            const pct = Math.min(
              100,
              Math.round((offer.currentOrders / offer.thresholdOrders) * 100)
            );
            const remaining = Math.max(0, offer.thresholdOrders - offer.currentOrders);

            return (
              <article
                key={offer.id}
                className="bg-white border border-[#E8E5DF] rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
                    <span className="font-semibold text-[#FC8019]">
                      PERI CAMPUS COLLECTIVE · {cafe?.name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {offer.expiresAtLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#1C1917]">{offer.title}</h3>
                    <p className="text-sm text-[#57534E] mt-1">
                      Eligible item: <strong className="text-[#1C1917]">{offer.itemOrCategory}</strong>
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] text-xs">
                    <div>
                      <p className="text-[#78716C]">Original Price</p>
                      <p className="text-sm font-semibold text-[#1C1917] tabular-nums mt-0.5">
                        ₹{offer.originalPrice}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#78716C]">Unlocked Price</p>
                      <p className="text-sm font-bold text-[#15803D] tabular-nums mt-0.5">
                        ₹{offer.offerPrice}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#78716C]">Your Order</p>
                      <p className="text-sm font-semibold text-[#1C1917] mt-0.5">Individual</p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C1917] tabular-nums">
                        <Users className="w-4 h-4 text-[#FC8019]" />
                        {offer.currentOrders} / {offer.thresholdOrders} campus orders placed
                      </span>
                      <span className="font-semibold text-[#FC8019] tabular-nums">
                        {remaining === 1 ? '1 more order unlocks ₹' + offer.rewardAmount + ' off!' : `${remaining} orders to unlock`}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#FAF9F6] border border-[#E8E5DF] overflow-hidden">
                      <div
                        className="h-full bg-[#FC8019] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Transparent Terms */}
                  <div className="text-xs text-[#57534E] space-y-1 bg-[#FAF9F6] p-3.5 rounded-xl">
                    <p>
                      <strong className="text-[#1C1917]">How it works:</strong> {offer.terms}
                    </p>
                    <p>
                      <strong className="text-[#1C1917]">Fallback rule:</strong> {offer.fallbackTerms}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F2EFE9]">
                  <span className="text-xs text-[#78716C]">
                    Funding: {offer.fundingModel}
                  </span>
                  <button
                    onClick={() => onOpenCafe(offer.cafeId)}
                    className="px-5 py-2.5 text-xs font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    Order from {cafe?.name}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Completed Offers & Reward Wallet History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">Unlocked & Completed Offers</h2>
          {completedOffers.length === 0 ? (
            <p className="text-sm text-[#78716C]">
              Completed campus goals will appear here once thresholds are reached.
            </p>
          ) : (
            <div className="space-y-3">
              {completedOffers.map((offer) => {
                const cafe = cafeMap.get(offer.cafeId);
                return (
                  <div
                    key={offer.id}
                    className="p-4 rounded-xl bg-[#F0FDF4] border border-[#15803D]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-[#1C1917]">{offer.title}</p>
                        <p className="text-xs text-[#57534E]">
                          {cafe?.name} · {offer.currentOrders}/{offer.thresholdOrders} orders · ₹{offer.rewardAmount} reward unlocked
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#15803D] shrink-0">
                      Goal Unlocked
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">Your Reward Credits</h2>
          {state.rewardCredits.length === 0 ? (
            <p className="text-sm text-[#78716C]">
              Participate in an active collective offer to earn demo reward credits.
            </p>
          ) : (
            <div className="space-y-2.5">
              {state.rewardCredits.map((credit) => (
                <div
                  key={credit.id}
                  className="p-3.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1C1917] truncate">
                      {credit.offerTitle}
                    </p>
                    <p className="text-[11px] text-[#78716C] mt-0.5">
                      {credit.earnedAt} · {credit.redeemed ? 'Redeemed' : 'Available in cart'}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#15803D] tabular-nums shrink-0">
                    +₹{credit.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="flex items-center gap-1.5 text-xs text-[#78716C] pt-2 border-t border-[#F2EFE9]">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
            Rewards never hold back or delay individual order preparation.
          </p>
        </div>
      </section>
    </div>
  );
};
