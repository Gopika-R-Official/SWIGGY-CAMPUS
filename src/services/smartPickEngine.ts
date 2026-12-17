import {
  BudgetTier,
  Cafe,
  MenuItem,
  SmartPickFilter,
  SmartPickRecommendation,
} from '../types';

export interface SmartPickOutput {
  recommendations: SmartPickRecommendation[];
  allMatching: Array<{ item: MenuItem; cafe: Cafe; fulfilmentMinutes: number }>;
  emptyReason: string | null;
  suggestions: string[];
}

function matchesBudget(price: number, budget: BudgetTier): boolean {
  switch (budget) {
    case 'under-50':
      return price < 50;
    case '50-70':
      return price >= 50 && price <= 70;
    case '70-100':
      return price >= 70 && price <= 100;
    case '100-150':
      return price >= 100 && price <= 150;
  }
}

export function getBudgetLabel(budget: BudgetTier): string {
  switch (budget) {
    case 'under-50':
      return 'Under ₹50';
    case '50-70':
      return '₹50–₹70';
    case '70-100':
      return '₹70–₹100';
    case '100-150':
      return '₹100–₹150';
  }
}

/**
 * Transparent rules-based SmartPick decision engine.
 * Filters strictly by availability, budget tier, break duration safety margin,
 * and dietary/category preference, then ranks across three decision lenses.
 */
export function runSmartPickEngine(
  menuItems: MenuItem[],
  cafes: Cafe[],
  filter: SmartPickFilter
): SmartPickOutput {
  const cafeMap = new Map(cafes.map((c) => [c.id, c]));

  // Allow 2 minutes walk/counter buffer inside break duration
  const maxAllowedPrep = Math.max(4, filter.breakDuration - 2);

  const candidates = menuItems
    .filter((item) => item.available)
    .map((item) => {
      const cafe = cafeMap.get(item.cafeId);
      if (!cafe) return null;
      const fulfilmentMinutes = item.prepMinutes + 2; // prep + pickup counter handoff
      return { item, cafe, fulfilmentMinutes };
    })
    .filter((entry): entry is { item: MenuItem; cafe: Cafe; fulfilmentMinutes: number } => entry !== null);

  const matching = candidates.filter(({ item, fulfilmentMinutes }) => {
    if (!matchesBudget(item.price, filter.budget)) return false;
    if (item.prepMinutes > maxAllowedPrep || fulfilmentMinutes > filter.breakDuration) return false;

    switch (filter.preference) {
      case 'Vegetarian':
        if (!item.isVeg) return false;
        break;
      case 'Non-vegetarian':
        if (item.isVeg) return false;
        break;
      case 'Snacks':
        if (item.category !== 'Snacks') return false;
        break;
      case 'Full meals':
        if (item.category !== 'Full meals') return false;
        break;
      case 'Beverages':
        if (item.category !== 'Beverages') return false;
        break;
      case 'Anything':
        break;
    }
    return true;
  });

  if (matching.length === 0) {
    const budgetMatchesIgnoringTime = candidates.filter(({ item }) => matchesBudget(item.price, filter.budget));
    let emptyReason = `No available ${filter.preference.toLowerCase()} items in ${getBudgetLabel(filter.budget)} can be prepared within a ${filter.breakDuration}-minute break.`;
    const suggestions: string[] = [];

    if (budgetMatchesIgnoringTime.length > 0) {
      emptyReason = `Items in ${getBudgetLabel(filter.budget)} need slightly longer prep time than your ${filter.breakDuration}-minute break allows.`;
      suggestions.push('Try extending your break window to 20 or 30 minutes');
      suggestions.push('Switch to Pickup counter pre-order before class ends');
    } else {
      suggestions.push('Try expanding your budget range (e.g. ₹50–₹70 or ₹70–₹100)');
      suggestions.push('Set food preference to Anything to include quick snacks and drinks');
    }

    return {
      recommendations: [],
      allMatching: [],
      emptyReason,
      suggestions,
    };
  }

  // Score helpers according to priority
  const priorityWeight = (entry: { item: MenuItem; fulfilmentMinutes: number }) => {
    const { item, fulfilmentMinutes } = entry;
    const valueRatio = (item.fillingScore * 12) / Math.max(item.price, 20);
    const speedScore = Math.max(0, 20 - fulfilmentMinutes);
    const priceScore = Math.max(0, 160 - item.price) / 10;
    const healthScore = item.isHealthy ? 8 : 0;

    switch (filter.priority) {
      case 'Cheapest':
        return priceScore * 2.2 + speedScore * 0.5;
      case 'Fastest':
        return speedScore * 2.4 + valueRatio * 1.2;
      case 'Best value':
        return valueRatio * 3.0 + speedScore * 0.8 + item.popularityScore * 0.05;
      case 'Healthier options':
        return healthScore * 2.5 + valueRatio * 1.5 + speedScore * 0.5;
    }
  };

  const byPriority = [...matching].sort((a, b) => priorityWeight(b) - priorityWeight(a));
  const byCheapest = [...matching].sort((a, b) => a.item.price - b.item.price || a.fulfilmentMinutes - b.fulfilmentMinutes);
  const byFastest = [...matching].sort((a, b) => a.fulfilmentMinutes - b.fulfilmentMinutes || a.item.price - b.item.price);

  const usedIds = new Set<string>();
  const recommendations: SmartPickRecommendation[] = [];

  // 1. Best Within Your Budget
  const budgetPick =
    filter.priority === 'Cheapest'
      ? byCheapest[0]
      : byPriority.find((c) => c.item.price <= 70) || byCheapest[0];
  usedIds.add(budgetPick.item.id);
  recommendations.push({
    categoryLabel: 'Best Within Your Budget',
    item: budgetPick.item,
    cafe: budgetPick.cafe,
    estimatedFulfilmentMinutes: budgetPick.fulfilmentMinutes,
    reason: `Recommended because it costs ₹${budgetPick.item.price} (${getBudgetLabel(filter.budget)}) with an estimated ${budgetPick.fulfilmentMinutes}-minute fulfilment inside your ${filter.breakDuration}-minute break.`,
  });

  // 2. Fastest Available
  const fastestPick = byFastest.find((c) => !usedIds.has(c.item.id)) || byFastest[0];
  usedIds.add(fastestPick.item.id);
  recommendations.push({
    categoryLabel: 'Fastest Available',
    item: fastestPick.item,
    cafe: fastestPick.cafe,
    estimatedFulfilmentMinutes: fastestPick.fulfilmentMinutes,
    reason: `Recommended because ${fastestPick.cafe.name} prepares it in ${fastestPick.item.prepMinutes} mins (${fastestPick.fulfilmentMinutes} mins total), leaving buffer time before your next class.`,
  });

  // 3. Best Value
  const valueSorted = [...matching].sort(
    (a, b) =>
      b.item.fillingScore / Math.max(b.item.price, 20) +
      (filter.priority === 'Healthier options' && b.item.isHealthy ? 0.15 : 0) -
      (a.item.fillingScore / Math.max(a.item.price, 20) +
        (filter.priority === 'Healthier options' && a.item.isHealthy ? 0.15 : 0))
  );
  const valuePick = valueSorted.find((c) => !usedIds.has(c.item.id)) || byPriority[0];
  recommendations.push({
    categoryLabel: 'Best Value',
    item: valuePick.item,
    cafe: valuePick.cafe,
    estimatedFulfilmentMinutes: valuePick.fulfilmentMinutes,
    reason: `Recommended because it pairs a ${valuePick.item.fillingScore}/10 portion score at ₹${valuePick.item.price} with ${valuePick.fulfilmentMinutes}-minute turnaround${valuePick.item.isHealthy ? ' and lighter ingredients' : ''}.`,
  });

  return {
    recommendations,
    allMatching: byPriority,
    emptyReason: null,
    suggestions: [],
  };
}
