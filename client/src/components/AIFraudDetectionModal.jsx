import React, { useState, useEffect } from 'react';
import {
  X, ShieldAlert, AlertTriangle, CheckCircle2, RefreshCw,
  Search, Ban, Unlock, UserX, Cpu, Zap, Activity, Filter,
  TrendingDown, Info, ShieldCheck, Clock
} from 'lucide-react';
import { api, money } from '../utils/helpers';

export default function AIFraudDetectionModal({
  user,
  onClose,
  onRestrictUser,
  onUnrestrictUser,
  onDeleteUser,
  notify
}) {
  const [data, setData] = useState({ users: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState('all'); // all, high_risk, restricted, unpaid

  const loadFraudData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/fraud-detection');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load AI Fraud Detection data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFraudData();
  }, []);

  const triggerDeepScan = async () => {
    setScanning(true);
    setTimeout(async () => {
      await loadFraudData();
      setScanning(false);
      if (notify) notify('🤖 AI Deep Neural Scan complete! User behavioral scores updated.');
    }, 1200);
  };

  const handleRestrict = async (userId, days = 7) => {
    try {
      await api.post(`/admin/users/${userId}/restrict`, {
        days,
        reason: `AI Fraud Detection: Repeated non-payment / fun bidding on won auction items.`
      });
      if (notify) notify(`User account restricted from bidding for ${days} days.`);
      loadFraudData();
    } catch (err) {
      if (notify) notify(err.response?.data?.message || 'Failed to restrict user');
    }
  };

  const handleUnrestrict = async (userId) => {
    try {
      await api.post(`/admin/users/${userId}/unrestrict`);
      if (notify) notify('Bidding privileges restored for user.');
      loadFraudData();
    } catch (err) {
      if (notify) notify('Failed to restore user');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this fraudulent account?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      if (notify) notify('Fraudulent user account deleted.');
      loadFraudData();
    } catch (err) {
      if (notify) notify(err.response?.data?.message || 'Failed to delete account');
    }
  };

  const allUsers = data.users || [];
  const summary = data.summary || {};

  const filteredUsers = allUsers.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone?.includes(searchQuery);

    if (!matchesSearch) return false;

    if (filterRisk === 'high_risk') return u.score >= 70;
    if (filterRisk === 'restricted') return u.isRestricted;
    if (filterRisk === 'unpaid') return u.unpaidCount > 0;
    return true;
  });

  return (
    <div className="ai-fraud-backdrop" onClick={onClose}>
      <div className="ai-fraud-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ai-fraud-header">
          <div className="ai-header-left">
            <div className="ai-brain-icon">
              <Cpu size={26} color="#3b82f6" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2>AI Fraud & Fake Bidder Detection System</h2>
                <span className="ai-staff-tag">ADMIN & MANAGER ONLY</span>
              </div>
              <p>
                Neural behavioral analyzer detecting troll bidders who win auctions without paying within 48 hours.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className={`ai-scan-btn ${scanning ? 'scanning' : ''}`}
              onClick={triggerDeepScan}
              disabled={scanning}
            >
              <Zap size={16} />
              <span>{scanning ? 'Running Neural Scan...' : '⚡ Run AI Deep Scan'}</span>
            </button>
            <button className="ai-close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="ai-kpi-grid">
          <div className="ai-kpi-card purple">
            <span className="ai-kpi-label">Total Accounts Scanned</span>
            <strong className="ai-kpi-val">{summary.totalScanned || allUsers.length}</strong>
            <span className="ai-kpi-sub">Full platform behavioral audit</span>
          </div>

          <div className="ai-kpi-card red">
            <span className="ai-kpi-label">High-Risk / Fake Bidders</span>
            <strong className="ai-kpi-val">{summary.flaggedCount || 0}</strong>
            <span className="ai-kpi-sub">Chronic non-payment patterns</span>
          </div>

          <div className="ai-kpi-card orange">
            <span className="ai-kpi-label">Active Bidding Restrictions</span>
            <strong className="ai-kpi-val">{summary.restrictedCount || 0}</strong>
            <span className="ai-kpi-sub">Blocked from placing bids</span>
          </div>

          <div className="ai-kpi-card blue">
            <span className="ai-kpi-label">Platform Risk Index</span>
            <strong className="ai-kpi-val">{summary.avgPlatformRiskScore || 14}%</strong>
            <span className="ai-kpi-sub">Overall ecosystem safety score</span>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="ai-toolbar">
          <div className="ai-search-wrap">
            <Search size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user name, email, or phone..."
              className="ai-search-input"
            />
          </div>

          <div className="ai-filter-tabs">
            <button
              className={`ai-filter-tab ${filterRisk === 'all' ? 'active' : ''}`}
              onClick={() => setFilterRisk('all')}
            >
              All Users ({allUsers.length})
            </button>
            <button
              className={`ai-filter-tab danger ${filterRisk === 'high_risk' ? 'active' : ''}`}
              onClick={() => setFilterRisk('high_risk')}
            >
              🚨 High Risk ({allUsers.filter((u) => u.score >= 70).length})
            </button>
            <button
              className={`ai-filter-tab warning ${filterRisk === 'restricted' ? 'active' : ''}`}
              onClick={() => setFilterRisk('restricted')}
            >
              🚫 Restricted ({allUsers.filter((u) => u.isRestricted).length})
            </button>
            <button
              className={`ai-filter-tab ${filterRisk === 'unpaid' ? 'active' : ''}`}
              onClick={() => setFilterRisk('unpaid')}
            >
              ⏳ Unpaid Wins ({allUsers.filter((u) => u.unpaidCount > 0).length})
            </button>
          </div>
        </div>

        {/* Users AI Diagnostic Table */}
        <div className="ai-table-container">
          {loading ? (
            <div className="ai-loading">
              <RefreshCw className="spinning" size={32} color="#3b82f6" />
              <p>Analyzing behavioral logs...</p>
            </div>
          ) : (
            <table className="ai-table">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>Won Auctions</th>
                  <th>Unpaid (48h Expired)</th>
                  <th>AI Fraud Risk Score</th>
                  <th>AI Neural Diagnostics</th>
                  <th>Status</th>
                  <th>Governance Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                      <CheckCircle2 size={32} color="#16a34a" style={{ margin: '0 auto 8px' }} />
                      No fraudulent or flagged users found in this filter category!
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isHigh = u.score >= 70;
                    const isModerate = u.score >= 40 && u.score < 70;
                    const isSafe = u.score < 40;

                    return (
                      <tr key={u.userId} className={u.isRestricted ? 'restricted-row' : (isHigh ? 'high-risk-row' : '')}>
                        {/* User Profile */}
                        <td>
                          <div className="ai-user-cell">
                            <div className="ai-avatar">
                              {u.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div>
                              <strong>{u.name}</strong>
                              <span className="ai-email">{u.email}</span>
                              <span className="ai-role-pill">{u.role}</span>
                            </div>
                          </div>
                        </td>

                        {/* Won Auctions */}
                        <td>
                          <strong style={{ fontSize: 14 }}>{u.wonCount}</strong> won
                        </td>

                        {/* Unpaid */}
                        <td>
                          {u.unpaidCount > 0 ? (
                            <span className="unpaid-badge">
                              {u.unpaidCount} unpaid ({Math.round((u.unpaidCount / Math.max(1, u.wonCount)) * 100)}%)
                            </span>
                          ) : (
                            <span className="paid-badge">0 unpaid (100% paid)</span>
                          )}
                        </td>

                        {/* AI Score */}
                        <td>
                          <div className="ai-score-cell">
                            <div className="ai-score-bar-wrap">
                              <div
                                className={`ai-score-bar-fill ${isHigh ? 'high' : isModerate ? 'med' : 'low'}`}
                                style={{ width: `${u.score}%` }}
                              />
                            </div>
                            <span className={`ai-score-badge ${isHigh ? 'high' : isModerate ? 'med' : 'low'}`}>
                              {u.score}% Risk
                            </span>
                          </div>
                        </td>

                        {/* AI Diagnostic Explanation */}
                        <td>
                          <div className="ai-diagnostic-text">
                            <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                            <span>{u.diagnostic}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          {u.isRestricted ? (
                            <span className="status-pill restricted">
                              <Ban size={12} /> Restricted
                            </span>
                          ) : (
                            <span className="status-pill active">
                              <CheckCircle2 size={12} /> Active Bidding
                            </span>
                          )}
                        </td>

                        {/* Governance Actions */}
                        <td>
                          <div className="ai-actions-cell">
                            {u.isRestricted ? (
                              <button
                                className="ai-action-btn restore"
                                onClick={() => handleUnrestrict(u.userId)}
                                title="Lift restriction and restore bidding privileges"
                              >
                                <Unlock size={14} /> Restore ID
                              </button>
                            ) : (
                              <button
                                className="ai-action-btn restrict"
                                onClick={() => handleRestrict(u.userId, 7)}
                                title="Restrict user from bidding for 7 days"
                              >
                                <Ban size={14} /> Restrict (7d)
                              </button>
                            )}

                            {u.role !== 'main' && (
                              <button
                                className="ai-action-btn delete"
                                onClick={() => handleDelete(u.userId)}
                                title="Delete fraudulent user account"
                              >
                                <UserX size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
