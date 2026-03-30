export function calcEnterprise(ent, sharedCosts, allocPct) {
  if (!ent) return {};
  
  const breeds = ent.breeds || [];
  const additionalProducts = ent.additionalProducts || [];
  const purchases = ent.purchases || [];
  const costs = ent.costs || {};
  const shared = sharedCosts || {};

  // 1. Production
  const totalBreedingFemales = breeds.reduce((a, b) => a + Number(b.count || 0), 0);
  const totalOffspring       = breeds.reduce((a, b) => a + (Number(b.count || 0) * Number(b.reproRate || 0)), 0);
  const availableForSale     = totalOffspring * Number(ent.survivalRate || 0);
  const animalsSold          = Math.round(availableForSale * Number(ent.offtakeRate || 0));

  // 2. Revenue — PRIMARY: meat/live animal sales (pro-rated by breed)
  const meatRevenue = breeds.reduce((sum, b) => {
    const share     = totalBreedingFemales > 0 ? Number(b.count || 0) / totalBreedingFemales : 0;
    const breedSold = Math.round(share * animalsSold);
    return sum + breedSold * Number(b.avgSaleWeight || 0) * Number(b.pricePerKg || 0);
  }, 0);

  // 3. Revenue — SECONDARY: additional products (wool, mohair, dairy, etc.)
  const additionalRevenue = additionalProducts
    .reduce((s, p) => s + Number(p.unitPrice || 0) * Number(p.quantity || 0), 0);

  const totalRevenue = (meatRevenue || 0) + (additionalRevenue || 0);

  // 4. Direct costs (enterprise-specific)
  const baseCosts = Object.values(costs).reduce((a, b) => a + Number(b || 0), 0);
  const purchaseCosts = purchases.reduce((sum, p) => sum + Number(p.totalValue || 0), 0);
  const directCosts = baseCosts + purchaseCosts;

  // 5. Allocated shared fixed costs
  const totalShared  = (Number(shared.debt || 0) * Number(shared.interestRate || 0))
                     + Number(shared.land || 0) + Number(shared.insurance || 0)
                     + Number(shared.vehicle || 0) + Number(shared.admin || 0);
  const allocatedFixed = totalShared * Number(allocPct || 0);

  // 6. Profitability metrics
  const totalCosts  = directCosts + allocatedFixed;
  const grossMargin = totalRevenue - directCosts;
  const netProfit   = totalRevenue - totalCosts;

  return {
    totalBreedingFemales, totalOffspring, availableForSale, animalsSold,
    meatRevenue, additionalRevenue, totalRevenue,
    directCosts, allocatedFixed, totalCosts,
    grossMargin, netProfit,
    grossMarginPct:       totalRevenue ? grossMargin / totalRevenue : 0,
    netMarginPct:         totalRevenue ? netProfit   / totalRevenue : 0,
    revenuePerHead:       animalsSold  ? totalRevenue / animalsSold : 0,
    costPerHead:          animalsSold  ? totalCosts   / animalsSold : 0,
    profitPerHead:        animalsSold  ? netProfit    / animalsSold : 0,
    breakEvenPricePerKg:  animalsSold && breeds[0]?.avgSaleWeight
                          ? totalCosts / (animalsSold * breeds[0].avgSaleWeight)
                          : 0,
  };
}

export function calcFarm(farm) {
  if (!farm || !farm.livestock) return { farm: { totalRevenue: 0, totalCosts: 0, totalProfit: 0, totalAnimals: 0 } };
  
  const res = {};
  const enterprises = ['sheep', 'goat', 'cattle'];
  
  for (const ent of enterprises) {
    if (farm.livestock[ent]?.enabled) {
      res[ent] = calcEnterprise(
        farm.livestock[ent],
        farm.sharedCosts,
        farm.costAlloc ? farm.costAlloc[ent] : 0
      );
    } else {
      // Return empty stats for disabled enterprises
      res[ent] = { totalRevenue: 0, totalCosts: 0, netProfit: 0, animalsSold: 0 };
    }
  }

  const results = Object.values(res);
  
  return {
    ...res,
    farm: {
      totalRevenue: results.reduce((a, b) => a + (b.totalRevenue || 0), 0),
      totalCosts:   results.reduce((a, b) => a + (b.totalCosts   || 0), 0),
      totalProfit:  results.reduce((a, b) => a + (b.netProfit    || 0), 0),
      totalAnimals: results.reduce((a, b) => a + (b.animalsSold  || 0), 0),
    }
  };
}
