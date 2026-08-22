import React from 'react';
import { UserRound, Store, Gavel, BadgeIndianRupee } from 'lucide-react';
import { money } from '../utils/helpers';
import { SectionTitle, Stat, Panel } from './CommonUI';

export default function AdminPanel({ data, stats, isMain, updateListingStatus, updateRole, reload }) {
  if (!data) return <section><SectionTitle title="Admin control" subtitle="Loading platform controls" /></section>;
  return (
    <section className="admin-screen">
      <SectionTitle title={isMain ? 'Main Sir control' : 'Admin control'} subtitle="Moderate the auction entries queue" />
      <div className="stats-row">
        <Stat icon={UserRound} label="Users" value={stats?.users || 0} />
        <Stat icon={Store} label="Listings" value={stats?.listings || 0} />
        <Stat icon={Gavel} label="Bids" value={stats?.bids || 0} />
        <Stat icon={BadgeIndianRupee} label="Volume" value={money(stats?.volume || 0)} />
      </div>
      <div className="dashboard-grid wide">
        <Panel title="Listing approval queue">
          {data.listings.map((listing) => (
            <div className="admin-row" key={listing.id}>
              <div><strong>{listing.title} ({listing.mode.toUpperCase()})</strong><span>{listing.sellerName} · {listing.status}</span></div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {listing.status === 'pending' && (
                  <>
                    <button onClick={() => updateListingStatus(listing.id, 'approved')}>Approve</button>
                    <button onClick={() => updateListingStatus(listing.id, 'rejected')}>Reject</button>
                  </>
                )}
                {listing.status !== 'pending' && <span className="badge">{listing.status}</span>}
              </div>
            </div>
          ))}
        </Panel>
        <Panel title="User roles">
          {data.users.map((user) => (
            <div className="admin-row" key={user.id}>
              <div><strong>{user.name}</strong><span>{user.email} · {user.role}</span></div>
              {isMain ? (
                <select value={user.role} onChange={(event) => updateRole(user.id, event.target.value)}>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="main">main</option>
                </select>
              ) : <span className="badge">{user.role}</span>}
            </div>
          ))}
        </Panel>
      </div>
    </section>
  );
}
