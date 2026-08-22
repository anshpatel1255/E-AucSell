// ============================================================
//  E-AucSell  —  Sports Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const sports = [
  {
    id: 'sport-001',
    title: 'SG Players Edition Grade 1 English Willow Cricket Bat',
    category: 'Gaming',
    subCategory: 'Cricket Gear',
    brand: 'SG',
    image: '/data/cricket_bat.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: null,
    slotFee: 0,
    registeredBidders: [],
    startingPrice: 22000,
    currentPrice: 24500,
    buyNowPrice: 32000,
    status: 'approved',
    condition: 'Brand New (Knocked)',
    location: 'Chandigarh',
    endsAt: new Date(now + 1000 * 60 * 60 * 10).toISOString(),
    description: 'SG Players Edition hand-crafted Grade 1 English Willow Cricket Bat. 9-11 straight grains, weight 1180g, custom toe guard attached.',
    specs: { willow: 'Grade 1 English Willow', weight: '1180 grams', grains: '10 straight grains', handle: '9-piece cane' }
  }
];

export default sports;
