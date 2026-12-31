import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Search, Truck, Clock, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import SEO from '../../components/common/SEO';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [trackingToken, setTrackingToken] = useState(searchParams.get('trackingToken') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTracking = async (e) => {
    if (e) e.preventDefault();
    if (!orderNumber) {
      return setError('Please enter your Order Number.');
    }

    setLoading(true);
    setError('');
    try {
      const payload = { orderNumber: orderNumber.trim() };
      if (trackingToken.trim()) payload.trackingToken = trackingToken.trim();

      const res = await api.post('/orders/track', payload);
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('orderNumber')) {
      fetchTracking();
    }
  }, [searchParams]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-8 bg-[#F7F5F0]">
      <SEO title="Order Status & Tracking | GT CLOTHING HUB" />

      <div className="border-b border-[#E5E2DC] pb-6 text-center space-y-2">
        <span className="text-[11px] font-mono font-bold text-[#666666] uppercase tracking-widest block">
          REAL-TIME FULFILLMENT STATUS
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold uppercase text-[#111111] font-display">
          TRACK YOUR ORDER
        </h1>
        <p className="text-xs text-[#666666] max-w-md mx-auto">
          Enter your Order Number to check live fulfillment and Delivery Docket details.
        </p>
      </div>

      {/* Lookup Form */}
      <form onSubmit={fetchTracking} className="bg-white border border-[#E5E2DC] p-6 sm:p-8 rounded-2xl space-y-4 max-w-2xl mx-auto shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-1 font-mono">
              Order Number *
            </label>
            <input
              type="text"
              placeholder="e.g. TSH-2026-434429"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="fashion-input uppercase font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#666666] uppercase tracking-widest mb-1 font-mono">
              Tracking Token (Optional)
            </label>
            <input
              type="text"
              placeholder="Paste token from receipt (Optional)"
              value={trackingToken}
              onChange={(e) => setTrackingToken(e.target.value)}
              className="fashion-input font-mono"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 rounded-lg">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" /> {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3.5 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" /> {loading ? 'LOOKING UP...' : 'TRACK ORDER STATUS'}
        </button>
      </form>

      {/* Order Status Display */}
      {order && (
        <div className="bg-white border border-[#E5E2DC] p-6 sm:p-8 rounded-2xl space-y-6 shadow-xs animate-fade-in">
          <div className="flex flex-wrap items-center justify-between border-b border-[#E5E2DC] pb-6 gap-4">
            <div>
              <span className="text-[10px] text-[#666666] font-mono uppercase tracking-widest">ORDER NUMBER</span>
              <h3 className="text-xl font-extrabold text-[#111111] font-display">{order.orderNumber}</h3>
              <p className="text-xs text-[#666666]">Placed on {formatDate(order.createdAt)}</p>
            </div>

            <div>
              <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-[#111111] text-white rounded-md font-mono">
                STATUS: {order.orderStatus}
              </span>
            </div>
          </div>

          {/* Timeline Status */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-4 text-center">
            <div className="p-4 bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl space-y-2">
              <Clock className="w-5 h-5 text-[#111111] mx-auto" />
              <span className="text-xs font-extrabold text-[#111111] uppercase block font-display">1. Placed</span>
              <span className="text-[10px] text-[#666666] font-mono block">{formatDate(order.createdAt)}</span>
            </div>

            <div className="p-4 bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl space-y-2">
              <CheckCircle2 className="w-5 h-5 text-[#111111] mx-auto" />
              <span className="text-xs font-extrabold text-[#111111] uppercase block font-display">2. Printing</span>
              <span className="text-[10px] text-[#666666] font-mono block">DTG Print In Progress</span>
            </div>

            <div className="p-4 bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl space-y-2">
              <Truck className="w-5 h-5 text-[#111111] mx-auto" />
              <span className="text-xs font-extrabold text-[#111111] uppercase block font-display">3. Courier</span>
              <span className="text-[10px] text-[#666666] font-mono block">{order.courier || 'Express Partner'}</span>
            </div>

            <div className="p-4 bg-[#F7F5F0] border border-[#E5E2DC] rounded-xl space-y-2">
              <PackageSearch className="w-5 h-5 text-[#111111] mx-auto" />
              <span className="text-xs font-extrabold text-[#111111] uppercase block font-display">4. Docket / AWB</span>
              <span className="text-[10px] text-[#666666] font-mono block select-all">{order.trackingNumber || 'Awaiting Dispatch'}</span>
            </div>
          </div>

          {order.trackingNumber && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase block tracking-wider">
                  DELIVERY DOCKET / AWB NUMBER
                </span>
                <span className="text-base font-extrabold font-mono text-emerald-900">{order.trackingNumber}</span>
                {order.courier && (
                  <span className="text-xs text-emerald-700 block font-sans">
                    Courier Partner: <strong>{order.courier}</strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {order.trackingUrl && /^https?:\/\//i.test(order.trackingUrl) && (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#111111] hover:bg-neutral-800 text-white font-mono text-[11px] font-bold rounded-lg uppercase inline-flex items-center gap-1.5"
                  >
                    Track Package <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <span className="px-3 py-1 bg-emerald-700 text-white font-mono text-[11px] font-bold rounded-lg uppercase">
                  {order.orderStatus || 'DISPATCHED'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


