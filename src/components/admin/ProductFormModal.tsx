import { useMemo, useRef, useState } from 'react';
import { BatteryCharging, ImagePlus, Link2, ShieldCheck, Star, Trash2, Upload, X, Zap } from 'lucide-react';
import { GALLERY_PRESETS } from '../../data/assets';
import { CATEGORY_SUBCATEGORIES, RELEASE_1_CATEGORIES } from '../../data/seedData';
import {
  Brand,
  CycleCategory,
  Product,
  ProductCondition,
  ProductGroup,
  ShopBranch,
  UsedGrade,
  VerificationStatus,
} from '../../types/cyclehub';
import { compressImageFile, formatINR, getFinalPrice } from '../shared/format';
import { SafeImage } from '../shared/SafeImage';

interface ProductFormModalProps {
  initial?: Product | null;
  brands: Brand[];
  branches: ShopBranch[];
  onClose: () => void;
  onSave: (product: Product) => void;
}

export function ProductFormModal({ initial, brands, branches, onClose, onSave }: ProductFormModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<CycleCategory>(initial?.category ?? 'Two Wheeler');
  const [subcategory, setSubcategory] = useState(
    initial?.subcategory ?? CATEGORY_SUBCATEGORIES[initial?.category ?? 'Two Wheeler'][0]
  );
  const [brand, setBrand] = useState(initial?.brand ?? brands.find((b) => b.categories.includes('Two Wheeler'))?.name ?? 'Ola Electric');
  const [condition, setCondition] = useState<ProductCondition>(initial?.condition ?? 'New');
  const [usedGrade, setUsedGrade] = useState<UsedGrade>(initial?.usedGrade ?? 'Excellent');
  const [purchaseYear, setPurchaseYear] = useState(initial?.purchaseYear ?? '2025');
  const [knownDefects, setKnownDefects] = useState(initial?.knownDefects ?? '');
  const [frameSerial, setFrameSerial] = useState(initial?.frameSerial ?? '');
  const [sku, setSku] = useState(initial?.sku ?? `VH-${Math.floor(1000 + Math.random() * 8999)}`);
  const [barcode, setBarcode] = useState(initial?.barcode ?? `8908123${Math.floor(100000 + Math.random() * 899999)}`);
  const [costPrice, setCostPrice] = useState(String(initial?.costPrice ?? 112000));
  const [price, setPrice] = useState(String(initial?.price ?? 129999));
  const [discountPercent, setDiscountPercent] = useState(String(initial?.discountPercent ?? 3));
  const [branchId, setBranchId] = useState(initial?.branchId ?? branches[0]?.id ?? 'br-1');
  const [stock, setStock] = useState(String(initial ? initial.branchStock[initial.branchId] ?? 5 : 6));
  const [description, setDescription] = useState(
    initial?.description ?? 'Factory-fresh EV inspected by E-VEHICLES certified high-voltage technicians with verified warranty coverage.'
  );
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(initial?.verificationStatus ?? 'Approved');

  // EV Technical & Battery Specs
  const [batteryCapacity, setBatteryCapacity] = useState(initial?.specs.batteryCapacity ?? '4.0 kWh');
  const [batteryChemistry, setBatteryChemistry] = useState(initial?.specs.batteryChemistry ?? 'LFP (Lithium Iron Phosphate)');
  const [claimedRange, setClaimedRange] = useState(initial?.specs.claimedRange ?? '195 km (IDC)');
  const [motorPower, setMotorPower] = useState(initial?.specs.motorPower ?? '11 kW');
  const [topSpeed, setTopSpeed] = useState(initial?.specs.topSpeed ?? '120 km/h');
  const [chargingTime, setChargingTime] = useState(initial?.specs.chargingTime ?? '4.5 hrs (0–80% AC)');
  const [fastCharging, setFastCharging] = useState(initial?.specs.fastCharging ?? 'Yes · Hypercharger DC');
  const [ipRating, setIpRating] = useState(initial?.specs.ipRating ?? 'IP67 Battery & Motor');
  const [payloadOrSeating, setPayloadOrSeating] = useState(initial?.specs.payloadOrSeating ?? '2 Seats');
  const [modelYear, setModelYear] = useState(initial?.specs.modelYear ?? '2026');
  const [color, setColor] = useState(initial?.specs.color ?? 'Obsidian Green');

  // Full Warranty Coverage Fields
  const [warrantyMonths, setWarrantyMonths] = useState(String(initial?.warrantyMonths ?? 36));
  const [vehicleWarranty, setVehicleWarranty] = useState(initial?.warranty.vehicleWarranty ?? '3 Years / 40,000 km');
  const [batteryWarranty, setBatteryWarranty] = useState(initial?.warranty.batteryWarranty ?? '8 Years / 80,000 km (≥70% SoH)');
  const [motorWarranty, setMotorWarranty] = useState(initial?.warranty.motorWarranty ?? '5 Years / 60,000 km');
  const [chargerWarranty, setChargerWarranty] = useState(initial?.warranty.chargerWarranty ?? '2 Years replacement warranty');
  const [coverageTerms, setCoverageTerms] = useState(
    initial?.warranty.coverageTerms ??
      'Covers manufacturing defects, battery capacity drop below 70% SoH, BMS faults, electric motor & controller failures, and on-board charger issues.'
  );
  const [exclusions, setExclusions] = useState(
    initial?.warranty.exclusions ??
      'Excludes accidental/physical damage, unauthorised modifications, water submersion beyond IP rating, non-approved chargers, and consumable wear items.'
  );
  const [extendedAvailable, setExtendedAvailable] = useState(initial?.warranty.extendedAvailable ?? true);
  const [extendedCost, setExtendedCost] = useState(String(initial?.warranty.extendedCost ?? 6999));

  const [images, setImages] = useState<string[]>(initial?.images?.length ? initial.images : [GALLERY_PRESETS[0].src]);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredBrands = useMemo(
    () => brands.filter((b) => b.categories.includes(category)),
    [brands, category]
  );

  const subcategories = CATEGORY_SUBCATEGORIES[category] ?? [];

  const handleCategoryChange = (nextCat: CycleCategory) => {
    setCategory(nextCat);
    const nextSubs = CATEGORY_SUBCATEGORIES[nextCat] ?? [];
    setSubcategory(nextSubs[0] ?? 'Standard');
    const matching = brands.filter((b) => b.categories.includes(nextCat));
    if (matching.length > 0 && !matching.some((b) => b.name === brand)) {
      setBrand(matching[0].name);
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const next: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        next.push(await compressImageFile(file));
      }
      if (next.length > 0) setImages((prev) => [...prev, ...next]);
      else setError('Please upload valid PNG, JPG, or WebP images.');
    } catch {
      setError('Image upload failed. Please try another file.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const inferGroup = (cat: CycleCategory, sub: string): ProductGroup => {
    if (cat === 'EV Components & Accessories') {
      return sub === 'Safety & Accessories' ? 'accessory' : 'component';
    }
    return 'vehicle';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError('Product / model title is required.');
    if (images.length === 0) return setError('Add at least one product image.');
    if (!batteryWarranty.trim() || !vehicleWarranty.trim()) {
      return setError('Vehicle warranty and Battery warranty terms are required.');
    }

    const br = branches.find((b) => b.id === branchId) ?? branches[0];
    const parsedPrice = Math.max(50, Number(price) || 0);
    const parsedCost = Math.max(20, Number(costPrice) || Math.round(parsedPrice * 0.85));
    const parsedDiscount = Math.min(80, Math.max(0, Number(discountPercent) || 0));
    const qty = Math.max(0, Number(stock) || 0);
    const group = inferGroup(category, subcategory);

    const nextBranchStock: Record<string, number> = initial?.branchStock ? { ...initial.branchStock } : {};
    branches.forEach((b) => {
      if (nextBranchStock[b.id] === undefined) nextBranchStock[b.id] = 0;
    });
    nextBranchStock[br.id] = qty;
    const totalStock = Object.values(nextBranchStock).reduce((s, n) => s + n, 0);

    onSave({
      id: initial?.id ?? `ev-${Date.now()}`,
      sku: sku.trim(),
      barcode: barcode.trim(),
      title: title.trim(),
      brand: brand.trim() || filteredBrands[0]?.name || 'Tata Motors',
      group,
      category,
      subcategory: subcategory.trim() || subcategories[0] || 'Electric Vehicle',
      condition,
      usedGrade: condition === 'Used' ? usedGrade : undefined,
      purchaseYear: condition === 'Used' ? purchaseYear : undefined,
      knownDefects: condition === 'Used' ? knownDefects : undefined,
      frameSerial: frameSerial.trim() || undefined,
      costPrice: parsedCost,
      price: parsedPrice,
      discountPercent: parsedDiscount,
      stock: totalStock,
      branchStock: nextBranchStock,
      lowStockThreshold: initial?.lowStockThreshold ?? 2,
      branchId: br.id,
      branchName: br.name,
      images,
      description: description.trim(),
      warrantyMonths: Math.max(0, Number(warrantyMonths) || 0),
      warranty: {
        vehicleWarranty: vehicleWarranty.trim(),
        batteryWarranty: batteryWarranty.trim(),
        motorWarranty: motorWarranty.trim() || 'Not Applicable',
        chargerWarranty: chargerWarranty.trim() || '1 Year standard warranty',
        coverageTerms: coverageTerms.trim(),
        exclusions: exclusions.trim(),
        extendedAvailable,
        extendedCost: extendedAvailable ? Math.max(0, Number(extendedCost) || 0) : undefined,
      },
      returnDays: initial?.returnDays ?? (group === 'vehicle' ? 7 : 10),
      emiAvailable: parsedPrice >= 15000,
      tradeInEligible: group === 'vehicle',
      storePickup: true,
      rating: initial?.rating ?? 4.8,
      reviewCount: initial?.reviewCount ?? 1,
      verificationStatus,
      featured: initial?.featured ?? true,
      createdAt: initial?.createdAt ?? new Date().toISOString().slice(0, 10),
      specs: {
        batteryCapacity: batteryCapacity.trim(),
        batteryChemistry: batteryChemistry.trim(),
        claimedRange: claimedRange.trim(),
        motorPower: motorPower.trim(),
        topSpeed: topSpeed.trim(),
        chargingTime: chargingTime.trim(),
        fastCharging: fastCharging.trim(),
        ipRating: ipRating.trim(),
        payloadOrSeating: payloadOrSeating.trim(),
        modelYear: modelYear.trim() || '2026',
        color: color.trim(),
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5" onClick={onClose}>
      <div
        className="w-full max-w-5xl max-h-[92vh] rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-surface)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[var(--ch-border)] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold">
              {initial ? 'Edit EV product, specs & warranty' : 'Add EV vehicle / component with full warranty'}
            </h2>
            <p className="text-[11px] text-[var(--ch-text-muted)]">
              3-Level Catalogue (Category → Brand → Model) · Publishes live to Customer Web, Mobile App & POS
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--ch-surface-2)] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto frame-scroll p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Upload Studio & Preview */}
          <div className="lg:col-span-4 space-y-3.5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
              onClick={() => fileRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                dragging ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)]' : 'border-[var(--ch-border)] bg-[var(--ch-canvas)] hover:border-[var(--ch-accent)]'
              }`}
            >
              <input ref={fileRef} type="file" accept="image/*" multiple onChange={(e) => void handleFiles(e.target.files)} className="hidden" />
              <Upload className="w-6 h-6 mx-auto text-[var(--ch-accent)] mb-2" />
              <p className="text-xs font-semibold">{uploading ? 'Compressing...' : 'Drag & drop or click to upload EV photo'}</p>
              <p className="text-[10px] text-[var(--ch-text-muted)] mt-1">JPG, PNG, WebP · Multiple angles</p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="w-3.5 h-3.5 text-[var(--ch-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste image URL..."
                  className="w-full h-9 pl-8 pr-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (urlInput.trim()) {
                    setImages((p) => [...p, urlInput.trim()]);
                    setUrlInput('');
                  }
                }}
                className="h-9 px-3 rounded-lg bg-[var(--ch-surface-2)] border border-[var(--ch-border)] text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {images.map((src, idx) => (
                <div key={idx} className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 group ${idx === 0 ? 'border-[var(--ch-accent)]' : 'border-[var(--ch-border)]'}`}>
                  <SafeImage src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                    {idx !== 0 && (
                      <button
                        type="button"
                        onClick={() => setImages((prev) => [prev[idx], ...prev.filter((_, i) => i !== idx)])}
                        className="p-1 rounded bg-white text-slate-900 cursor-pointer"
                        title="Set as cover"
                      >
                        <Star className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 rounded bg-rose-600 text-white cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <p className="text-[10px] text-[var(--ch-text-muted)] mb-1 flex items-center gap-1">
                <ImagePlus className="w-3 h-3" /> EV Studio quick-pick
              </p>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {GALLERY_PRESETS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setImages((prev) => (prev.includes(g.src) ? prev : [...prev, g.src]))}
                    className="w-14 h-10 rounded overflow-hidden border border-[var(--ch-border)] shrink-0 cursor-pointer"
                    title={g.label}
                  >
                    <SafeImage src={g.src} alt={g.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Live Card Preview */}
            <div className="p-3 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] space-y-2">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ch-text-muted)]">Storefront Card Preview</p>
              <div className="rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] overflow-hidden">
                <div className="aspect-[16/10] bg-[var(--ch-surface-2)]">
                  <SafeImage src={images[0]} alt={title || 'Preview'} className="w-full h-full object-cover" />
                </div>
                <div className="p-3 space-y-1.5 text-xs">
                  <p className="text-[10px] text-[var(--ch-text-muted)]">
                    {category} → {brand}
                  </p>
                  <p className="font-display font-bold truncate">{title || 'EV Model Title'}</p>
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-[var(--ch-surface-2)] font-mono-num font-semibold">{batteryCapacity || '—'}</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--ch-surface-2)] font-mono-num">{claimedRange || '—'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-medium text-[var(--ch-accent)]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Battery: {batteryWarranty || '—'}</span>
                  </div>
                  <div className="pt-1 border-t border-[var(--ch-border)] flex justify-between items-center">
                    <span className="text-[10px] text-[var(--ch-text-muted)]">{subcategory}</span>
                    <span className="font-mono-num font-bold text-[var(--ch-accent)]">
                      {formatINR(getFinalPrice(Number(price) || 0, Number(discountPercent) || 0))}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: 3-Level Catalogue + EV Specs + Full Warranty */}
          <div className="lg:col-span-8 space-y-4 text-xs">
            {error && <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-600 font-medium">{error}</div>}

            {/* Section 1: Basic Info & 3-Level Hierarchy */}
            <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] p-3.5 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-text-muted)]">
                1. Catalogue Hierarchy (Level 1 Category → Level 2 Brand → Level 3 Model)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Level 1 · Category</label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as CycleCategory)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  >
                    {RELEASE_1_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Level 2 · Brand ({filteredBrands.length} in category)</label>
                  <input
                    list="vh-brand-list"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Select or type brand"
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  />
                  <datalist id="vh-brand-list">
                    {filteredBrands.map((b) => <option key={b.id} value={b.name} />)}
                    {brands.filter((b) => !filteredBrands.some((f) => f.id === b.id)).map((b) => <option key={b.id} value={b.name} />)}
                  </datalist>
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Subcategory / Type</label>
                  <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  >
                    {subcategories.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Level 3 · Product / Model Name *</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Ola S1 Pro Gen 3 (4 kWh)"
                    required
                    className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-medium"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Primary Hub / Branch</label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  >
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Cost Price (₹)</label>
                  <input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Selling Price (₹)</label>
                  <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Discount %</label>
                  <input type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Branch Qty</label>
                  <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Condition</label>
                  <select value={condition} onChange={(e) => setCondition(e.target.value as ProductCondition)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                    <option value="New">New</option>
                    <option value="Used">Used / Pre-owned</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">SKU</label>
                  <input value={sku} onChange={(e) => setSku(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Barcode</label>
                  <input value={barcode} onChange={(e) => setBarcode(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">VIN / Battery Serial</label>
                  <input value={frameSerial} onChange={(e) => setFrameSerial(e.target.value)} placeholder="e.g. MA3EV..." className="w-full h-9 px-2 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
              </div>

              {condition === 'Used' && (
                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[var(--ch-surface-2)]">
                  <select value={usedGrade} onChange={(e) => setUsedGrade(e.target.value as UsedGrade)} className="h-8 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-surface)]">
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                  <input value={purchaseYear} onChange={(e) => setPurchaseYear(e.target.value)} placeholder="Purchase Year" className="h-8 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                  <input value={knownDefects} onChange={(e) => setKnownDefects(e.target.value)} placeholder="Battery SoH / notes" className="h-8 px-2 rounded border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
              )}
            </div>

            {/* Section 2: EV Battery & Technical Specs */}
            <div className="rounded-xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] p-3.5 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-accent)] flex items-center gap-1.5">
                <BatteryCharging className="w-4 h-4" /> 2. Battery &amp; EV Technical Specifications
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Battery Capacity (kWh)</label>
                  <input value={batteryCapacity} onChange={(e) => setBatteryCapacity(e.target.value)} placeholder="e.g. 45 kWh" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Battery Chemistry</label>
                  <input value={batteryChemistry} onChange={(e) => setBatteryChemistry(e.target.value)} placeholder="LFP / NMC / Li-Ion" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Claimed Range (km)</label>
                  <input value={claimedRange} onChange={(e) => setClaimedRange(e.target.value)} placeholder="e.g. 489 km (MIDC)" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Motor Power (kW)</label>
                  <input value={motorPower} onChange={(e) => setMotorPower(e.target.value)} placeholder="e.g. 106 kW" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Top Speed</label>
                  <input value={topSpeed} onChange={(e) => setTopSpeed(e.target.value)} placeholder="e.g. 150 km/h" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Charging Time</label>
                  <input value={chargingTime} onChange={(e) => setChargingTime(e.target.value)} placeholder="e.g. 56 min DC" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Fast Charging</label>
                  <input value={fastCharging} onChange={(e) => setFastCharging(e.target.value)} placeholder="Yes · 50 kW CCS2" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">IP Protection Rating</label>
                  <input value={ipRating} onChange={(e) => setIpRating(e.target.value)} placeholder="IP67 Battery & Motor" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Seating / Payload</label>
                  <input value={payloadOrSeating} onChange={(e) => setPayloadOrSeating(e.target.value)} placeholder="5 Seats / 1000 kg" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Model Year</label>
                  <input value={modelYear} onChange={(e) => setModelYear(e.target.value)} placeholder="2026" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Colour / Finish</label>
                  <input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Jet Black / Pearl White" className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]" />
                </div>
              </div>
            </div>

            {/* Section 3: FULL Warranty Coverage */}
            <div className="rounded-xl border-2 border-[var(--ch-accent)]/35 bg-[var(--ch-accent-soft)]/35 p-3.5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-accent)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> 3. Complete EV Warranty Details (Shown to Customers)
                </div>
                <span className="text-[10px] text-[var(--ch-text-muted)] flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[var(--ch-accent)]" /> Mandatory for EV transparency
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-semibold block mb-1">Vehicle / Product Warranty *</label>
                  <input
                    value={vehicleWarranty}
                    onChange={(e) => setVehicleWarranty(e.target.value)}
                    placeholder="e.g. 3 Years / 1,25,000 km"
                    required
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold block mb-1">Battery Warranty (with km / SoH) *</label>
                  <input
                    value={batteryWarranty}
                    onChange={(e) => setBatteryWarranty(e.target.value)}
                    placeholder="e.g. 8 Years / 1,60,000 km (≥70% SoH)"
                    required
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold block mb-1">Motor &amp; Controller Warranty</label>
                  <input
                    value={motorWarranty}
                    onChange={(e) => setMotorWarranty(e.target.value)}
                    placeholder="e.g. 5 Years / 80,000 km"
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold block mb-1">Charger &amp; Adapter Warranty</label>
                  <input
                    value={chargerWarranty}
                    onChange={(e) => setChargerWarranty(e.target.value)}
                    placeholder="e.g. 2 Years replacement warranty"
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold block mb-1">What&apos;s Covered (Terms &amp; Conditions)</label>
                <textarea
                  value={coverageTerms}
                  onChange={(e) => setCoverageTerms(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold block mb-1">Exclusions &amp; Care Notes</label>
                <textarea
                  value={exclusions}
                  onChange={(e) => setExclusions(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                <div>
                  <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Primary Warranty (Months)</label>
                  <input type="number" value={warrantyMonths} onChange={(e) => setWarrantyMonths(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                </div>
                <label className="h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] flex items-center gap-2 cursor-pointer sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={extendedAvailable}
                    onChange={(e) => setExtendedAvailable(e.target.checked)}
                    className="accent-[var(--ch-accent)]"
                  />
                  <span className="font-medium">Offer Extended EV Warranty Plan</span>
                </label>
                {extendedAvailable && (
                  <div>
                    <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Extended Plan Cost (₹)</label>
                    <input type="number" value={extendedCost} onChange={(e) => setExtendedCost(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] font-mono-num" />
                  </div>
                )}
              </div>
            </div>

            {/* Section 4: Description & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Listing Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full p-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]" />
              </div>
              <div>
                <label className="text-[10px] text-[var(--ch-text-muted)] block mb-1">Verification Status</label>
                <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)]">
                  <option value="Approved">Approved (Live)</option>
                  <option value="Pending Verification">Pending Verification</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--ch-border)]">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-[var(--ch-border)] font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-semibold cursor-pointer">
                {initial ? 'Save EV Changes' : 'Publish EV Product'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
