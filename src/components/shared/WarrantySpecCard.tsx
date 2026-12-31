import { BatteryCharging, Clock, Cpu, Gauge, ShieldCheck, Users, Zap } from 'lucide-react';
import { Product } from '../../types/cyclehub';
import { formatINR } from './format';

interface WarrantySpecCardProps {
  product: Product;
  compact?: boolean;
}

export function WarrantySpecCard({ product, compact = false }: WarrantySpecCardProps) {
  const { specs, warranty } = product;

  return (
    <div className="space-y-3">
      {/* Battery & Performance Specs */}
      <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <BatteryCharging className="w-4 h-4 text-[var(--ch-accent)]" />
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-text)]">
            Battery &amp; EV Specifications
          </h4>
        </div>
        <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'} gap-2 text-[11px]`}>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[10px] text-[var(--ch-text-muted)] block">Battery</span>
            <span className="font-mono-num font-bold text-[var(--ch-text)]">{specs.batteryCapacity}</span>
            <span className="text-[9.5px] text-[var(--ch-text-muted)] block truncate">{specs.batteryChemistry}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[10px] text-[var(--ch-text-muted)] flex items-center gap-1"><Gauge className="w-3 h-3" /> Range</span>
            <span className="font-mono-num font-bold text-[var(--ch-accent)]">{specs.claimedRange}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[10px] text-[var(--ch-text-muted)] flex items-center gap-1"><Zap className="w-3 h-3" /> Motor</span>
            <span className="font-mono-num font-bold">{specs.motorPower}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[10px] text-[var(--ch-text-muted)] flex items-center gap-1"><Clock className="w-3 h-3" /> Charging</span>
            <span className="font-semibold leading-tight block">{specs.chargingTime}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[10px] text-[var(--ch-text-muted)] flex items-center gap-1"><Users className="w-3 h-3" /> Capacity</span>
            <span className="font-semibold">{specs.payloadOrSeating}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[10px] text-[var(--ch-text-muted)] flex items-center gap-1"><Cpu className="w-3 h-3" /> IP / Year</span>
            <span className="font-semibold">{specs.ipRating} · {specs.modelYear}</span>
          </div>
        </div>
        {!compact && (
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] text-[var(--ch-text-muted)] px-1">
            <span>Top Speed: <strong className="text-[var(--ch-text)]">{specs.topSpeed}</strong></span>
            <span>Fast Charging: <strong className="text-[var(--ch-text)]">{specs.fastCharging}</strong></span>
            <span>Finish: <strong className="text-[var(--ch-text)]">{specs.color}</strong></span>
          </div>
        )}
      </div>

      {/* Full Warranty Coverage Matrix */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Complete Warranty Coverage
            </h4>
          </div>
          {warranty.extendedAvailable && warranty.extendedCost ? (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 whitespace-nowrap">
              Extended +{formatINR(warranty.extendedCost)}
            </span>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[9.5px] uppercase tracking-wider text-[var(--ch-text-muted)] block">Vehicle / Product</span>
            <span className="font-bold text-[var(--ch-text)]">{warranty.vehicleWarranty}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-emerald-500/30">
            <span className="text-[9.5px] uppercase tracking-wider text-emerald-700 font-semibold block">Battery Warranty</span>
            <span className="font-bold text-emerald-700">{warranty.batteryWarranty}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[9.5px] uppercase tracking-wider text-[var(--ch-text-muted)] block">Motor &amp; Controller</span>
            <span className="font-bold text-[var(--ch-text)]">{warranty.motorWarranty}</span>
          </div>
          <div className="p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)]">
            <span className="text-[9.5px] uppercase tracking-wider text-[var(--ch-text-muted)] block">Charger Warranty</span>
            <span className="font-bold text-[var(--ch-text)]">{warranty.chargerWarranty}</span>
          </div>
        </div>
        <div className="mt-2 space-y-1 text-[10.5px] text-[var(--ch-text-muted)] px-0.5 leading-relaxed">
          <p><strong className="text-[var(--ch-text)]">Covered:</strong> {warranty.coverageTerms}</p>
          <p><strong className="text-[var(--ch-text)]">Exclusions:</strong> {warranty.exclusions}</p>
        </div>
      </div>
    </div>
  );
}
