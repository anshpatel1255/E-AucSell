import React from 'react';
import { Download } from 'lucide-react';
import { money } from '../utils/helpers';

export default function ReceiptModal({ order, onClose, onDownloadTXT, onDownloadCSV }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="receipt-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="receipt-header">
          <div className="receipt-logo">
            <span>E</span><span>Auc</span><span>Sell</span>
          </div>
          <p style={{ margin: 0, fontWeight: '700' }}>INVOICE RECEIPT</p>
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Receipt ID: {order.id}</span>
        </div>

        <div className="receipt-details-list">
          <div className="receipt-details-row">
            <span>Date Published</span>
            <strong>{new Date(order.createdAt).toLocaleString()}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Product Purchase</span>
            <strong>{order.title}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Buyer Name</span>
            <strong>{order.buyerName}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Delivery State</span>
            <strong>{order.deliveryState}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Address Details</span>
            <strong style={{ maxWidth: '240px', textAlign: 'right' }}>{order.deliveryAddress}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Payment Mode</span>
            <strong>{order.paymentMethod.toUpperCase()}</strong>
          </div>
          <div className="receipt-details-row">
            <span>Platform Commission (2.5%)</span>
            <strong>{money(order.commission || 0)}</strong>
          </div>
        </div>

        <div className="receipt-total-box">
          <span>Net Charged Total</span>
          <strong>{money(order.amount)}</strong>
        </div>

        <div className="receipt-download-actions">
          <button className="primary" onClick={() => onDownloadTXT(order)} style={{ gap: '6px' }}>
            <Download size={16} /> Download PDF (TXT)
          </button>
          <button className="secondary" onClick={() => onDownloadCSV(order)} style={{ gap: '6px' }}>
            <Download size={16} /> Export Excel (CSV)
          </button>
        </div>

        <button className="secondary" onClick={onClose} style={{ width: '100%', marginTop: '12px' }}>
          Close Invoice
        </button>
      </article>
    </div>
  );
}
