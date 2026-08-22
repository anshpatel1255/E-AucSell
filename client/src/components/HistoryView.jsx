import React from 'react';
import { money } from '../utils/helpers';
import { SectionTitle, Panel, Row, Empty } from './CommonUI';

export default function HistoryView({ activity }) {
  return (
    <section>
      <SectionTitle title="Live bid activities" subtitle="Every logged action remains visible for audit" />
      <div className="dashboard-grid">
        <Panel title="My Bidding History">
          {activity.bids.map((bid) => (
            <Row key={bid.id} title={`Bid amount logged`} meta={new Date(bid.createdAt).toLocaleString()} value={money(bid.amount)} />
          ))}
          {!activity.bids.length && <Empty text="No bids placed yet" />}
        </Panel>
        <Panel title="My Listings History">
          {activity.listings.map((listing) => (
            <Row key={listing.id} title={listing.title} meta={`${listing.mode.toUpperCase()} · ${listing.status}`} value={money(listing.currentPrice)} />
          ))}
          {!activity.listings.length && <Empty text="No items listed yet" />}
        </Panel>
      </div>
    </section>
  );
}
