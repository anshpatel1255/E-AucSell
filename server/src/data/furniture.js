// ============================================================
//  E-AucSell  —  Furniture Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const furniture = [
  {
    id: 'furn-001',
    title: 'Solid Teak Wood King Size Bed with Hydraulic Storage',
    category: 'Home',
    subCategory: 'Beds',
    brand: 'Custom Crafted',
    image: '/data/teak_bed.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: 'night',
    slotFee: 99,
    registeredBidders: [],
    startingPrice: 38000,
    currentPrice: 41000,
    buyNowPrice: 49000,
    status: 'approved',
    condition: 'Brand New',
    location: 'Bangalore',
    endsAt: new Date(now + 1000 * 60 * 60 * 7).toISOString(),
    description: '100% Solid Teak Wood King Size Bed with premium melamine finish. Gas-lift hydraulic storage drawers underneath.',
    specs: { size: 'King (72" x 78")', material: 'Teak Wood', storage: 'Hydraulic Gas-Lift', finish: 'Walnut Matte' }
  }
];

export default furniture;
