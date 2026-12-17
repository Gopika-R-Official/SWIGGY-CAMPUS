import { RewardCredit } from '../types';

export function getCreditAvailableBalance(credit: RewardCredit): number {
  if (credit.redeemed) return 0;
  const remaining =
    typeof credit.remainingAmount === 'number' ? credit.remainingAmount : credit.amount;
  return Math.max(0, remaining);
}

export function getTotalAvailableWalletBalance(
  credits: RewardCredit[],
  studentDemoId?: string
): number {
  return credits
    .filter((c) => !studentDemoId || !c.studentDemoId || c.studentDemoId === studentDemoId)
    .reduce((sum, c) => sum + getCreditAvailableBalance(c), 0);
}

/**
 * Consumes up to `amountToConsume` across unredeemed reward credits (FIFO),
 * preserving any unused remainder on partially consumed credits.
 */
export function consumeWalletCredits(
  credits: RewardCredit[],
  amountToConsume: number,
  studentDemoId?: string
): { updatedCredits: RewardCredit[]; amountConsumed: number } {
  let remainingToDeduct = Math.max(0, amountToConsume);
  let consumed = 0;

  // Consume oldest unredeemed credits first (array end -> start, or reverse chronologically)
  // Credits are stored newest-first, so iterate from oldest to newest for fair FIFO consumption
  const updated = [...credits];
  for (let i = updated.length - 1; i >= 0; i--) {
    const credit = updated[i];
    if (studentDemoId && credit.studentDemoId && credit.studentDemoId !== studentDemoId) {
      continue;
    }
    const avail = getCreditAvailableBalance(credit);
    if (avail <= 0 || remainingToDeduct <= 0) continue;

    if (avail <= remainingToDeduct) {
      updated[i] = {
        ...credit,
        remainingAmount: 0,
        redeemed: true,
      };
      remainingToDeduct -= avail;
      consumed += avail;
    } else {
      const nextRemaining = avail - remainingToDeduct;
      updated[i] = {
        ...credit,
        remainingAmount: nextRemaining,
        redeemed: false,
      };
      consumed += remainingToDeduct;
      remainingToDeduct = 0;
    }
  }

  return { updatedCredits: updated, amountConsumed: consumed };
}
