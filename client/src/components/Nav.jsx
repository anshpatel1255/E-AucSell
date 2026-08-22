import React from 'react';
import {
  Store,
  Gavel,
  Sparkles,
  PackagePlus,
  LayoutDashboard,
  UserRound,
  PackageCheck,
  History,
  ShieldCheck,
  Truck,
  LogOut
} from 'lucide-react';

export default function Nav({ user, view, setView, logout, isStaff }) {
  const isDelivery = user?.role === 'delivery';

  const links = isDelivery ? [
    ['delivery', 'Delivery Portal', Truck],
    ['profile-settings', 'Profile & Vehicle', UserRound]
  ] : [
    ['home', 'Marketplace Deals', Store],
    ['live-auctions', 'Live Slot Auctions', Gavel],
    ['d-buy-sell', 'D-Buy_Sell (OLX Style)', Sparkles],
    ['sell', 'Sell Your Product', PackagePlus],
    ['dashboard', 'Dashboard overview', LayoutDashboard],
    ['profile-settings', 'Profile & Address', UserRound],
    ['orders', 'Your Orders', PackageCheck],
    ['history', 'History logs', History]
  ];

  return (
    <aside className="nav-card">
      {links.map(([id, label, Icon]) => (
        <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>
          <Icon size={18} /> {label}
        </button>
      ))}
      {isStaff && (
        <button className={view === 'admin' ? 'active' : ''} onClick={() => setView('admin')}>
          <ShieldCheck size={18} /> {user?.role === 'manager' ? 'Manager Portal' : 'Admin Control'}
        </button>
      )}
      {isDelivery && (
        <button className={view === 'delivery' ? 'active' : ''} onClick={() => setView('delivery')}>
          <Truck size={18} /> Delivery Dispatch
        </button>
      )}
      {user && <button onClick={logout}><LogOut size={18} /> Logout</button>}
    </aside>
  );
}
