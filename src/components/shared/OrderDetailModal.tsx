import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Package,
  ReceiptIndianRupee,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { Language, Order, OrderStatus, Product } from '../../types/cyclehub';
import { SafeImage } from './SafeImage';
import { formatINR } from './format';

interface OrderDetailModalProps {
  order: Order;
  products: Product[];
  language: Language;
  mode?: 'desktop' | 'mobile';
  onClose: () => void;
  onSubmitOrderReview: (orderId: string, rating: number, feedback: string) => void;
}

const TRACKING_STEPS: OrderStatus[] = [
  'Order Created',
  'Accepted',
  'Packed',
  'Dispatched',
  'Delivered',
];

export function OrderDetailModal({
  order,
  products,
  language,
  mode = 'desktop',
  onClose,
  onSubmitOrderReview,
}: OrderDetailModalProps) {
  const isTa = language === 'ta';
  const [rating, setRating] = useState(order.orderRating ?? 5);
  const [feedback, setFeedback] = useState(order.orderFeedback ?? '');
  const [submittedNow, setSubmittedNow] = useState(false);

  const isDelivered = order.status === 'Delivered';
  const isCancelled = order.status === 'Cancelled';
  const stepIndex = TRACKING_STEPS.indexOf(order.status);

  const handleRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    onSubmitOrderReview(order.id, rating, feedback.trim());
    setSubmittedNow(true);
  };

  const containerClass =
    mode === 'mobile'
      ? 'absolute inset-0 z-40 bg-black/60 flex items-end'
      : 'fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4';

  const sheetClass =
    mode === 'mobile'
      ? 'w-full max-h-[90%] overflow-y-auto no-scrollbar rounded-t-3xl bg-[var(--ch-surface)] border-t border-[var(--ch-border)] shadow-2xl flex flex-col'
      : 'w-full max-w-2xl max-h-[90vh] overflow-y-auto frame-scroll rounded-2xl bg-[var(--ch-surface)] border border-[var(--ch-border)] shadow-2xl flex flex-col';

  return (
    <div className={containerClass} onClick={onClose}>
      <div className={sheetClass} onClick={(e) => e.stopPropagation()}>
        {mode === 'mobile' && <div className="w-10 h-1 bg-[var(--ch-border)] rounded-full mx-auto mt-2.5 shrink-0" />}

        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--ch-border)] flex items-center justify-between gap-3 sticky top-0 bg-[var(--ch-surface)] z-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold font-mono-num">{order.id}</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                  isDelivered
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : isCancelled
                    ? 'bg-rose-500/15 text-rose-600'
                    : 'bg-[var(--ch-accent-soft)] text-[var(--ch-accent)]'
                }`}
              >
                {order.status}
              </span>
            </div>
            <p className="text-[11px] text-[var(--ch-text-muted)] mt-0.5">
              {order.channel} · {order.createdAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--ch-surface-2)] cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs">
          {/* Tracking Timeline */}
          <div className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-display font-bold flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[var(--ch-accent)]" />
                <span>{isTa ? 'ஆர்டர் டிராக்கிங் நிலை' : 'Order Tracking Status'}</span>
              </p>
              <span className="text-[10px] text-[var(--ch-text-muted)]">{order.fulfillment}</span>
            </div>

            {isCancelled ? (
              <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-600 font-semibold">
                {isTa ? 'இந்த ஆர்டர் ரத்து செய்யப்பட்டுள்ளது.' : 'This order has been cancelled.'}
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {TRACKING_STEPS.map((st, idx) => {
                  const done = stepIndex >= idx;
                  const current = stepIndex === idx;
                  return (
                    <div key={st} className="flex flex-col items-center text-center gap-1">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                          done
                            ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)]'
                            : 'bg-[var(--ch-surface-2)] text-[var(--ch-text-muted)] border border-[var(--ch-border)]'
                        } ${current ? 'ring-2 ring-[var(--ch-accent)]/30' : ''}`}
                      >
                        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      <span
                        className={`text-[9px] leading-tight ${
                          done ? 'text-[var(--ch-text)] font-semibold' : 'text-[var(--ch-text-muted)]'
                        }`}
                      >
                        {st === 'Order Created' ? 'Placed' : st}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Customer / Branch / Payment Info */}
          <div className={`grid ${mode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
            <div className="p-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-1">
              <p className="font-bold text-[11px] flex items-center gap-1 text-[var(--ch-text-muted)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--ch-accent)]" />
                {isTa ? 'டெலிவரி & கிளை விவரம்' : 'Customer & Branch'}
              </p>
              <p className="font-semibold">{order.customerName}</p>
              <p className="font-mono-num text-[11px] text-[var(--ch-text-muted)]">{order.customerPhone}</p>
              <p className="text-[11px] text-[var(--ch-text-muted)] leading-snug">{order.address}</p>
              <p className="text-[10.5px] font-semibold text-[var(--ch-accent)] pt-0.5">{order.branchName}</p>
            </div>
            <div className="p-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-1">
              <p className="font-bold text-[11px] flex items-center gap-1 text-[var(--ch-text-muted)]">
                <ReceiptIndianRupee className="w-3.5 h-3.5 text-[var(--ch-accent)]" />
                {isTa ? 'கட்டண விவரம்' : 'Payment Details'}
              </p>
              <p className="font-semibold">{order.paymentMethod}</p>
              <p className="text-[11px] text-[var(--ch-text-muted)]">
                Status: <strong className="text-[var(--ch-text)]">{order.paymentStatus}</strong>
              </p>
              {order.cashierName && (
                <p className="text-[11px] text-[var(--ch-text-muted)]">Cashier: {order.cashierName}</p>
              )}
              {order.couponCode && (
                <p className="text-[10.5px] font-mono-num text-emerald-700 font-semibold">Coupon: {order.couponCode}</p>
              )}
            </div>
          </div>

          {/* Items & Warranty Details */}
          <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden">
            <div className="px-3.5 py-2.5 bg-[var(--ch-surface-2)] border-b border-[var(--ch-border)] font-display font-bold flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[var(--ch-accent)]" />
              <span>{isTa ? 'ஆர்டர் பொருட்கள் & வாரண்டி' : 'Items & Warranty Coverage'}</span>
            </div>
            <div className="divide-y divide-[var(--ch-border)]">
              {order.items.map((item, idx) => {
                const prod = products.find((p) => p.id === item.productId);
                return (
                  <div key={`${item.productId}-${idx}`} className="p-3.5 space-y-2">
                    <div className="flex gap-3">
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-[var(--ch-surface-2)] border border-[var(--ch-border)] shrink-0">
                        <SafeImage src={item.image || prod?.images[0]} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold leading-tight">{item.title}</p>
                        <p className="text-[10.5px] text-[var(--ch-text-muted)] font-mono-num mt-0.5">
                          {item.brand} · {item.sku} · Qty {item.qty}
                        </p>
                        {item.serialNumber && (
                          <p className="text-[10px] font-mono-num text-[var(--ch-text-muted)]">VIN/Serial: {item.serialNumber}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono-num font-bold">{formatINR(item.price * item.qty)}</p>
                        <p className="text-[10px] font-mono-num text-[var(--ch-text-muted)]">{formatINR(item.price)} ea</p>
                      </div>
                    </div>

                    {prod?.warranty && (
                      <div className="p-2.5 rounded-lg bg-emerald-500/8 border border-emerald-500/20 text-[10.5px] space-y-1">
                        <p className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{isTa ? 'வாரண்டி விவரங்கள்' : 'Warranty Included'}</span>
                        </p>
                        <div className={`grid ${mode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-x-3 gap-y-0.5 text-[10px] text-[var(--ch-text)]`}>
                          <span><strong>Vehicle:</strong> {prod.warranty.vehicleWarranty}</span>
                          {prod.warranty.batteryWarranty !== 'N/A' && (
                            <span><strong>Battery:</strong> {prod.warranty.batteryWarranty}</span>
                          )}
                          {prod.warranty.motorWarranty !== 'N/A' && (
                            <span><strong>Motor:</strong> {prod.warranty.motorWarranty}</span>
                          )}
                          {prod.warranty.chargerWarranty !== 'N/A' && (
                            <span><strong>Charger:</strong> {prod.warranty.chargerWarranty}</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Price Summary */}
          <div className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-1.5">
            <p className="font-display font-bold mb-1">{isTa ? 'விலைச் சுருக்கம்' : 'Price Summary'}</p>
            <div className="flex justify-between text-[var(--ch-text-muted)]">
              <span>{isTa ? 'கூட்டுத்தொகை' : 'Subtotal'}</span>
              <span className="font-mono-num">{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[var(--ch-accent)]">
                <span>{isTa ? 'தள்ளுபடி' : 'Discount'}</span>
                <span className="font-mono-num">-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[var(--ch-text-muted)]">
              <span>{isTa ? 'GST வரி' : 'GST Tax'}</span>
              <span className="font-mono-num">{formatINR(order.tax)}</span>
            </div>
            <div className="flex justify-between text-[var(--ch-text-muted)]">
              <span>{isTa ? 'டெலிவரி' : 'Delivery'}</span>
              <span className="font-mono-num">{order.shipping > 0 ? formatINR(order.shipping) : 'Free'}</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-[var(--ch-border)]">
              <span>{isTa ? 'மொத்தத் தொகை' : 'Grand Total'}</span>
              <span className="font-mono-num text-[var(--ch-accent)]">{formatINR(order.total)}</span>
            </div>
          </div>

          {/* Delivery-Gated Order Rating & Feedback */}
          <div className="p-4 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display font-bold flex items-center gap-1.5">
                {isDelivered ? (
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                ) : (
                  <Lock className="w-4 h-4 text-[var(--ch-text-muted)]" />
                )}
                <span>{isTa ? 'ஆர்டர் ரேட்டிங் & ஃபீட்பேக்' : 'Order Rating & Feedback'}</span>
              </p>
              <span className="font-mono-num text-[10px] text-[var(--ch-text-muted)]">#{order.id}</span>
            </div>

            {!isDelivered ? (
              <div className="p-3 rounded-lg bg-[var(--ch-surface)] border border-dashed border-[var(--ch-border)] flex items-start gap-2.5 text-[11px] text-[var(--ch-text-muted)]">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[var(--ch-accent)]" />
                <div>
                  <p className="font-semibold text-[var(--ch-text)]">
                    {isTa ? 'டெலிவரிக்குப் பின் திறக்கும்' : 'Unlocks after delivery'}
                  </p>
                  <p className="mt-0.5">
                    {isTa
                      ? 'இந்த ஆர்டர் Delivered நிலைக்கு மாறியவுடன் மட்டுமே ஸ்டார் ரேட்டிங் மற்றும் ஃபீட்பேக் வழங்க முடியும்.'
                      : 'Star rating and feedback are enabled exclusively once this order is marked as Delivered.'}
                  </p>
                </div>
              </div>
            ) : order.orderRating && !submittedNow ? (
              <div className="p-3.5 rounded-lg bg-[var(--ch-surface)] border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < (order.orderRating ?? 0) ? 'fill-amber-500 text-amber-500' : 'text-[var(--ch-border)]'}`}
                      />
                    ))}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {isTa ? 'பதிவானது' : 'Submitted'} · {order.id}
                  </span>
                </div>
                <p className="text-xs text-[var(--ch-text)] leading-relaxed">{order.orderFeedback}</p>
                {order.ratedAt && (
                  <p className="text-[10px] text-[var(--ch-text-muted)]">{order.ratedAt}</p>
                )}
              </div>
            ) : submittedNow ? (
              <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isTa
                      ? `நன்றி! ${rating}★ ரேட்டிங் ${order.id} உடன் இணைக்கப்பட்டது.`
                      : `Thank you! Your ${rating}★ rating is linked to ${order.id}.`}
                  </span>
                </p>
                <p className="text-[11px] opacity-90">{feedback}</p>
              </div>
            ) : (
              <form onSubmit={handleRate} className="space-y-3">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${n <= rating ? 'text-amber-500 fill-amber-500' : 'text-[var(--ch-border)]'}`}
                      />
                    </button>
                  ))}
                  <span className="ml-1 font-mono-num font-bold text-[var(--ch-text)]">{rating} / 5</span>
                </div>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3}
                  required
                  placeholder={
                    isTa
                      ? `${order.id} ஆர்டர் அனுபவம், டெலிவரி மற்றும் வாரண்டி பற்றி எழுதுங்கள்...`
                      : `Share your experience with order ${order.id}, delivery & warranty...`
                  }
                  className="w-full p-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-xs focus:outline-none focus:border-[var(--ch-accent)]"
                />
                <button
                  type="submit"
                  className="w-full h-10 rounded-xl bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] hover:bg-[var(--ch-accent-hover)] text-xs font-bold cursor-pointer"
                >
                  {isTa ? 'ரேட்டிங் & ஃபீட்பேக் அனுப்பு' : `Submit Rating for ${order.id}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
