// ============================================================
//  E-AucSell  —  Books / Collectibles Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const books = [
  {
    id: 'book-001',
    title: 'The Alchemist — Signed Collector Edition by Paulo Coelho',
    category: 'Collectibles',
    subCategory: 'Rare Books',
    brand: 'HarperCollins',
    image: '/data/alchemist.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: null,
    slotFee: 0,
    registeredBidders: [],
    startingPrice: 12000,
    currentPrice: 14500,
    buyNowPrice: 20000,
    status: 'approved',
    condition: 'Mint / Unread',
    location: 'Kolkata',
    endsAt: new Date(now + 1000 * 60 * 60 * 12).toISOString(),
    description: 'Limited 25th Anniversary Hardcover Collector Edition signed by author Paulo Coelho. Gold gilded edges with certificate of authenticity.',
    specs: { binding: 'Hardcover Gilded', edition: '25th Anniversary Signed', condition: 'Mint' }
  }
];

export default books;
