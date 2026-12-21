'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Product, DEFAULT_CATEGORIES } from '@/lib/types';
import Image from 'next/image';
import { compressImage } from '@/lib/compressImage';
import { ADMIN_BOTTLE_PRESETS, resolveProductTheme } from '@/lib/bottleTheme';
import richProducts from '@/data/products.json';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form inputs
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState(180);
  const [formComparePrice, setFormComparePrice] = useState<number | ''>('');
  const [formRating, setFormRating] = useState<number>(4.8);
  const [formCategory, setFormCategory] = useState('MENS');
  const [formGender, setFormGender] = useState('UNISEX');
  const [formNoteProfile, setFormNoteProfile] = useState('');
  const [formVolume, setFormVolume] = useState('100 ml');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formAdditionalImages, setFormAdditionalImages] = useState<string[]>([]);
  const [formBadge, setFormBadge] = useState('');
  const [formVisible, setFormVisible] = useState(true);
  const [formIsBestseller, setFormIsBestseller] = useState(false);
  const [formIsNewLaunch, setFormIsNewLaunch] = useState(false);
  const [formIsTrending, setFormIsTrending] = useState(false);
  const [formIsGifting, setFormIsGifting] = useState(false);

  // Rich Product Page Fields
  const [formHook, setFormHook] = useState('');
  const [formTopNotes, setFormTopNotes] = useState('');
  const [formHeartNotes, setFormHeartNotes] = useState('');
  const [formBaseNotes, setFormBaseNotes] = useState('');
  const [formSizes, setFormSizes] = useState<{ size: string; stock: number }[]>([{ size: '100ml', stock: 50 }]);
  const [formCheckPills, setFormCheckPills] = useState('');
  const [formWhyBullets, setFormWhyBullets] = useState<{ title: string; text: string }[]>([]);
  const [formJourneyOpening, setFormJourneyOpening] = useState('');
  const [formJourneyHeart, setFormJourneyHeart] = useState('');
  const [formJourneyDryDown, setFormJourneyDryDown] = useState('');
  const [formSpecsList, setFormSpecsList] = useState<{ key: string; value: string }[]>([]);
  const [formFaqs, setFormFaqs] = useState<{ question: string; answer: string }[]>([]);
  const [formPageBgColor, setFormPageBgColor] = useState('');
  const [formPageTextColor, setFormPageTextColor] = useState('');
  const [formSeoTitle, setFormSeoTitle] = useState('');
  const [formSeoDescription, setFormSeoDescription] = useState('');
  const [formSeoKeywords, setFormSeoKeywords] = useState('');

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      }
    } catch (error) {
      console.error('Failed to fetch categories', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(products);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update local state immediately
    const updatedItems = items.map((item, index) => ({ ...item, position: index }));
    setProducts(updatedItems);

    // Persist to server
    try {
      await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: updatedItems.map(item => ({ id: item.id, position: item.position }))
        })
      });
    } catch (error) {
      console.error('Failed to reorder', error);
      // Revert on fail
      fetchProducts();
    }
  };

  const toggleVisibility = async (id: string, currentStatus: boolean) => {
    try {
      setProducts(products.map(p => p.id === id ? { ...p, visible: !currentStatus } : p));
      await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: !currentStatus })
      });
    } catch (error) {
      console.error('Failed to toggle visibility');
      fetchProducts();
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts(products.filter(p => p.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete');
    }
  };

  const openDrawer = (product: Product | null = null) => {
    if (product) {
      const richFallback = (richProducts as any[]).find(
        (rp) => rp.name?.toLowerCase() === product.name?.toLowerCase()
      );
      const effectiveTopNotes =
        Array.isArray(product.top_notes) && product.top_notes.length > 0
          ? product.top_notes
          : richFallback?.scent_notes?.top || [];
      const effectiveHeartNotes =
        Array.isArray(product.heart_notes) && product.heart_notes.length > 0
          ? product.heart_notes
          : richFallback?.scent_notes?.mid || [];
      const effectiveBaseNotes =
        Array.isArray(product.base_notes) && product.base_notes.length > 0
          ? product.base_notes
          : richFallback?.scent_notes?.base || [];
      const effectiveJourney =
        product.fragrance_journey &&
        (product.fragrance_journey.opening || product.fragrance_journey.heart || product.fragrance_journey.dry_down)
          ? product.fragrance_journey
          : richFallback?.fragrance_journey;
      const effectiveSpecs =
        product.key_features !== undefined && product.key_features !== null
          ? product.key_features
          : richFallback?.key_features;
      const effectiveFaqs =
        product.faqs !== undefined && product.faqs !== null
          ? product.faqs
          : Array.isArray(richFallback?.faqs)
          ? richFallback.faqs
          : [];

      setEditingProduct(product);
      setFormName(product.name);
      setFormDescription(product.description || '');
      setFormPrice(product.price);
      setFormComparePrice(product.compare_at_price ?? '');
      setFormRating(product.rating ?? 4.8);
      setFormCategory((product.category || 'MENS').toUpperCase().trim());
      setFormGender(product.gender || 'UNISEX');
      setFormNoteProfile(product.note_profile || '');
      setFormVolume(product.volume || '100 ml');
      setFormImageUrl(product.image_url || '');
      setFormAdditionalImages(product.additional_images || []);
      setFormBadge(product.badge || '');
      setFormVisible(product.visible);
      setFormIsBestseller(Boolean(product.is_bestseller));
      setFormIsNewLaunch(Boolean(product.is_new_launch));
      setFormIsTrending(Boolean(product.is_trending));
      setFormIsGifting(Boolean(product.is_gifting));
      setFormHook(product.hook ?? richFallback?.hook ?? '');
      setFormTopNotes(Array.isArray(effectiveTopNotes) ? effectiveTopNotes.join(', ') : '');
      setFormHeartNotes(Array.isArray(effectiveHeartNotes) ? effectiveHeartNotes.join(', ') : '');
      setFormBaseNotes(Array.isArray(effectiveBaseNotes) ? effectiveBaseNotes.join(', ') : '');
      setFormSizes(
        Array.isArray(product.sizes) && product.sizes.length > 0
          ? product.sizes
          : [{ size: product.volume || '100ml', stock: 50 }]
      );
      setFormCheckPills(Array.isArray(product.check_pills) ? product.check_pills.join(', ') : '');
      setFormWhyBullets(Array.isArray(product.why_bullets) ? product.why_bullets : []);
      setFormJourneyOpening(effectiveJourney?.opening || '');
      setFormJourneyHeart(effectiveJourney?.heart || '');
      setFormJourneyDryDown(effectiveJourney?.dry_down || '');
      setFormSpecsList(
        effectiveSpecs && typeof effectiveSpecs === 'object'
          ? Object.entries(effectiveSpecs).map(([k, v]) => ({ key: k, value: String(v) }))
          : []
      );
      setFormFaqs(Array.isArray(effectiveFaqs) ? effectiveFaqs : []);
      setFormPageBgColor(product.page_bg_color || '');
      setFormPageTextColor(product.page_text_color || '');
      setFormSeoTitle(product.seo_title || richFallback?.seo_title || '');
      setFormSeoDescription(product.seo_description || richFallback?.seo_description || '');
      const effectiveSeoKw = Array.isArray(product.shopify_keywords) && product.shopify_keywords.length > 0
        ? product.shopify_keywords
        : richFallback?.shopify_keywords || [];
      setFormSeoKeywords(Array.isArray(effectiveSeoKw) ? effectiveSeoKw.join(', ') : '');
    } else {
      setEditingProduct(null);
      setFormName('');
      setFormDescription('');
      setFormPrice(180);
      setFormComparePrice('');
      setFormRating(4.8);
      setFormCategory(categories[0] || 'MENS');
      setFormGender('UNISEX');
      setFormNoteProfile('');
      setFormVolume('100 ml');
      setFormImageUrl('');
      setFormAdditionalImages([]);
      setFormBadge('');
      setFormVisible(true);
      setFormIsBestseller(false);
      setFormIsNewLaunch(false);
      setFormIsTrending(false);
      setFormIsGifting(false);
      setFormHook('');
      setFormTopNotes('');
      setFormHeartNotes('');
      setFormBaseNotes('');
      setFormSizes([{ size: '100ml', stock: 50 }]);
      setFormCheckPills('');
      setFormWhyBullets([]);
      setFormJourneyOpening('');
      setFormJourneyHeart('');
      setFormJourneyDryDown('');
      setFormSpecsList([]);
      setFormFaqs([]);
      setFormPageBgColor('');
      setFormPageTextColor('');
      setFormSeoTitle('');
      setFormSeoDescription('');
      setFormSeoKeywords('');
    }
    setIsDrawerOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    const inputElement = e.target;

    setUploading(true);
    try {
      const file = await compressImage(rawFile);
      const res = await fetch(`/api/admin/upload?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'image/jpeg',
          'x-filename': file.name.replace(/[^\x20-\x7E]/g, '_'),
        },
        body: file,
      });

      if (res.ok) {
        const data = await res.json();
        setFormImageUrl(data.url);
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Failed to upload image.');
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Upload error.');
    } finally {
      if (inputElement) inputElement.value = '';
      setUploading(false);
    }
  };

  const handleAdditionalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const inputElement = e.target;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const rawFile = files[i];
        const file = await compressImage(rawFile);
        const res = await fetch(`/api/admin/upload?filename=${encodeURIComponent(file.name)}`, {
          method: 'POST',
          headers: {
            'Content-Type': file.type || 'image/jpeg',
            'x-filename': file.name.replace(/[^\x20-\x7E]/g, '_'),
          },
          body: file,
        });
        if (res.ok) {
          const data = await res.json();
          setFormAdditionalImages(prev => [...prev, data.url]);
        }
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Upload error.');
    } finally {
      if (inputElement) inputElement.value = '';
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPrice || !formImageUrl) {
      alert('Please fill in Name, Price, and Image.');
      return;
    }

    setSubmitting(true);
    const parseCsv = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const specsRecord: Record<string, string> = {};
    formSpecsList.forEach((row) => {
      if (row.key.trim() && row.value.trim()) {
        specsRecord[row.key.trim()] = row.value.trim();
      }
    });

    const hasJourney =
      formJourneyOpening.trim() || formJourneyHeart.trim() || formJourneyDryDown.trim();

    const payload = {
      name: formName,
      description: formDescription,
      price: Number(formPrice),
      compare_at_price: formComparePrice !== '' ? Number(formComparePrice) : null,
      rating: Number(formRating) || 4.8,
      category: formCategory,
      gender: formGender,
      note_profile: formNoteProfile.trim() || null,
      volume: formVolume,
      image_url: formImageUrl,
      additional_images: formAdditionalImages,
      badge: formBadge.trim() || null,
      visible: formVisible,
      is_bestseller: formIsBestseller,
      is_new_launch: formIsNewLaunch,
      is_trending: formIsTrending,
      is_gifting: formIsGifting,
      hook: formHook.trim() || null,
      top_notes: parseCsv(formTopNotes),
      heart_notes: parseCsv(formHeartNotes),
      base_notes: parseCsv(formBaseNotes),
      sizes: formSizes.filter((s) => s.size.trim()),
      check_pills: formCheckPills.trim() ? parseCsv(formCheckPills) : null,
      why_bullets:
        formWhyBullets.filter((b) => b.title.trim() || b.text.trim()).length > 0
          ? formWhyBullets.filter((b) => b.title.trim() || b.text.trim())
          : null,
      fragrance_journey: hasJourney
        ? {
            opening: formJourneyOpening.trim(),
            heart: formJourneyHeart.trim(),
            dry_down: formJourneyDryDown.trim(),
          }
        : null,
      key_features: editingProduct || Object.keys(specsRecord).length > 0 ? specsRecord : null,
      faqs: editingProduct
        ? formFaqs.filter((f) => f.question.trim() && f.answer.trim())
        : formFaqs.filter((f) => f.question.trim() && f.answer.trim()).length > 0
        ? formFaqs.filter((f) => f.question.trim() && f.answer.trim())
        : null,
      page_bg_color: formPageBgColor.trim() || null,
      page_text_color: formPageTextColor.trim() || null,
      seo_title: formSeoTitle.trim() || null,
      seo_description: formSeoDescription.trim() || null,
      shopify_keywords: formSeoKeywords.trim() ? parseCsv(formSeoKeywords) : null,
    };

    try {
      let res;
      if (editingProduct) {
        res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        setIsDrawerOpen(false);
        fetchProducts();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save product.');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving product.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading products...</div>;
  }

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="admin-page-title">Products</h1>
        <button onClick={() => openDrawer(null)} className="admin-btn-primary">
          + Add Product
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <div className="th col-drag"></div>
          <div className="th col-image">Image</div>
          <div className="th col-name">Name</div>
          <div className="th col-price">Price</div>
          <div className="th col-badge">Badge</div>
          <div className="th col-status">Status</div>
          <div className="th col-actions">Actions</div>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="products">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="table-body">
                {products.length === 0 && (
                  <div className="empty-state">No products found. Add your first product.</div>
                )}
                {products.map((product, index) => (
                  <Draggable key={product.id} draggableId={product.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`table-row ${snapshot.isDragging ? 'dragging' : ''}`}
                      >
                        <div className="td col-drag" {...provided.dragHandleProps}>
                          <span className="drag-handle">⋮⋮</span>
                        </div>
                        <div className="td col-image">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} className="row-img" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="row-img-placeholder"></div>
                          )}
                        </div>
                        <div className="td col-name">
                          <strong>{product.name}</strong>
                          <span className="subtext">{product.category}</span>
                        </div>
                        <div className="td col-price">₹{product.price}</div>
                        <div className="td col-badge">
                          {product.badge ? (
                            <span className="badge-tag">{product.badge}</span>
                          ) : (
                            <span className="subtext">—</span>
                          )}
                        </div>
                        <div className="td col-status">
                          <button 
                             className={`toggle-btn ${product.visible ? 'on' : 'off'}`}
                             onClick={() => toggleVisibility(product.id, product.visible)}
                          >
                            {product.visible ? 'Visible' : 'Hidden'}
                          </button>
                        </div>
                        <div className="td col-actions">
                          <button onClick={() => openDrawer(product)} className="action-link edit">Edit</button>
                          <button onClick={() => deleteProduct(product.id)} className="action-link delete">Delete</button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Sliding Form Drawer */}
      <div className={`drawer-overlay ${isDrawerOpen ? 'open' : ''}`} onClick={() => setIsDrawerOpen(false)}>
        <div className={`drawer-content ${isDrawerOpen ? 'open' : ''}`} onClick={(e) => e.stopPropagation()} data-lenis-prevent="true">
          <div className="drawer-header">
            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <button className="close-btn" onClick={() => setIsDrawerOpen(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="drawer-form">
            <div className="form-group">
              <label>Name</label>
              <input 
                type="text" 
                value={formName} 
                onChange={(e) => setFormName(e.target.value)} 
                placeholder="Product Name"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select 
                  value={formCategory} 
                  onChange={(e) => setFormCategory(e.target.value)} 
                  required
                >
                  {formCategory && !categories.includes(formCategory) && (
                    <option value={formCategory} style={{ background: '#0d0d0d', color: '#fff' }}>
                      {formCategory}
                    </option>
                  )}
                  {categories.map((cat) => (
                    <option key={cat} value={cat} style={{ background: '#0d0d0d', color: '#fff' }}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Volume</label>
                <input 
                  type="text" 
                  value={formVolume} 
                  onChange={(e) => setFormVolume(e.target.value)} 
                  placeholder="e.g. 100 ml"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Price (₹)</label>
                <input 
                  type="number" 
                  value={formPrice} 
                  onChange={(e) => setFormPrice(Number(e.target.value))} 
                  placeholder="599"
                  required
                />
              </div>

              <div className="form-group">
                <label>Compare at Price / MRP (₹)</label>
                <input 
                  type="number" 
                  value={formComparePrice} 
                  onChange={(e) => setFormComparePrice(e.target.value ? Number(e.target.value) : '')} 
                  placeholder="e.g. 1699 (for strikethrough discount)"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Default Star Rating (shown when product has 0 reviews)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={formRating}
                onChange={(e) => setFormRating(Number(e.target.value))}
                placeholder="4.8"
              />
            </div>

            {/* Product Page Bottle Color & Text Color */}
            {(() => {
              const previewTheme = resolveProductTheme(
                formName,
                formPageBgColor || null,
                formPageTextColor || null
              );
              return (
                <div style={{ border: '1px solid rgba(212,175,55,0.28)', borderRadius: '8px', padding: '14px', marginBottom: '16px', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
                    <label style={{ margin: 0, fontWeight: 700, color: '#d4af37', fontSize: '0.82rem' }}>
                      Product Page Bottle Theme Colors
                    </label>
                    {(formPageBgColor || formPageTextColor) && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormPageBgColor('');
                          setFormPageTextColor('');
                        }}
                        style={{ background: 'none', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.75)', borderRadius: '4px', padding: '3px 8px', fontSize: '0.7rem', cursor: 'pointer' }}
                      >
                        Reset to Auto Bottle Match
                      </button>
                    )}
                  </div>

                  <div className="form-row" style={{ marginBottom: '10px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label style={{ fontSize: '0.75rem' }}>Background Color (Auto if empty)</label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="color"
                          value={previewTheme.bg}
                          onChange={(e) => setFormPageBgColor(e.target.value)}
                          style={{ width: '40px', height: '36px', padding: '2px', cursor: 'pointer' }}
                        />
                        <input
                          type="text"
                          value={formPageBgColor}
                          onChange={(e) => setFormPageBgColor(e.target.value)}
                          placeholder={`Auto (${previewTheme.bg})`}
                          style={{ flex: 1 }}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label style={{ fontSize: '0.75rem' }}>Text Color (Auto contrast if empty)</label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="color"
                          value={previewTheme.text}
                          onChange={(e) => setFormPageTextColor(e.target.value)}
                          style={{ width: '40px', height: '36px', padding: '2px', cursor: 'pointer' }}
                        />
                        <input
                          type="text"
                          value={formPageTextColor}
                          onChange={(e) => setFormPageTextColor(e.target.value)}
                          placeholder={`Auto (${previewTheme.text})`}
                          style={{ flex: 1 }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    {ADMIN_BOTTLE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setFormPageBgColor(preset.bg);
                          setFormPageTextColor(preset.text);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(255,255,255,0.14)',
                          color: '#fff',
                          borderRadius: '999px',
                          padding: '4px 10px',
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                        }}
                      >
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: preset.bg, border: '1px solid rgba(255,255,255,0.4)' }} />
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ background: previewTheme.bg, color: previewTheme.text, padding: '10px 14px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>
                      {formName || 'PERFUME NAME'} — ₹{formPrice || 777}
                    </span>
                    <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                      {formPageBgColor ? 'Custom Theme' : 'Auto Bottle Match'}
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="form-row">
              <div className="form-group">
                <label>Gender Tag</label>
                <select 
                  value={formGender} 
                  onChange={(e) => setFormGender(e.target.value)}
                >
                  <option value="UNISEX" style={{ background: '#0d0d0d', color: '#fff' }}>UNISEX</option>
                  <option value="HIM" style={{ background: '#0d0d0d', color: '#fff' }}>HIM / MEN</option>
                  <option value="HER" style={{ background: '#0d0d0d', color: '#fff' }}>HER / WOMEN</option>
                </select>
              </div>

              <div className="form-group">
                <label>Note Profile</label>
                <input 
                  type="text" 
                  value={formNoteProfile} 
                  onChange={(e) => setFormNoteProfile(e.target.value)} 
                  placeholder="e.g. Gourmand, Vanilla, Floral"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Campaign Badge (Optional)</label>
              <input 
                type="text" 
                value={formBadge} 
                onChange={(e) => setFormBadge(e.target.value)} 
                placeholder="e.g. NEW LAUNCH, TRENDING, CUSTOMISABLE"
              />
            </div>

            <div className="form-row" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', margin: '14px 0' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#fff' }}>
                <input 
                  type="checkbox" 
                  checked={formIsBestseller} 
                  onChange={(e) => setFormIsBestseller(e.target.checked)} 
                />
                Best Seller
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#fff' }}>
                <input 
                  type="checkbox" 
                  checked={formIsNewLaunch} 
                  onChange={(e) => setFormIsNewLaunch(e.target.checked)} 
                />
                New Launch
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#fff' }}>
                <input 
                  type="checkbox" 
                  checked={formIsTrending} 
                  onChange={(e) => setFormIsTrending(e.target.checked)} 
                />
                Trending / Season Favorite
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer', color: '#fff' }}>
                <input 
                  type="checkbox" 
                  checked={formIsGifting} 
                  onChange={(e) => setFormIsGifting(e.target.checked)} 
                />
                Gifting Edit Set
              </label>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea 
                value={formDescription} 
                onChange={(e) => setFormDescription(e.target.value)} 
                placeholder="Fragrance description..."
                rows={4}
              />
            </div>

            <div className="form-group">
              <label>Short Hook / Product Subtitle</label>
              <input
                type="text"
                value={formHook}
                onChange={(e) => setFormHook(e.target.value)}
                placeholder="e.g. Charisma you can wear — vibrant citrus, warm spice, rich leather."
              />
            </div>

            <div className="form-group">
              <label>Top Notes (comma-separated)</label>
              <input
                type="text"
                value={formTopNotes}
                onChange={(e) => setFormTopNotes(e.target.value)}
                placeholder="e.g. Blood Mandarin, Grapefruit, Mint"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Heart Notes (comma-separated)</label>
                <input
                  type="text"
                  value={formHeartNotes}
                  onChange={(e) => setFormHeartNotes(e.target.value)}
                  placeholder="e.g. Cinnamon, Rose, Spices"
                />
              </div>
              <div className="form-group">
                <label>Base Notes (comma-separated)</label>
                <input
                  type="text"
                  value={formBaseNotes}
                  onChange={(e) => setFormBaseNotes(e.target.value)}
                  placeholder="e.g. Leather, Amber, Woody Notes"
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0 }}>Available Sizes &amp; Stock</label>
                <button
                  type="button"
                  onClick={() => setFormSizes((prev) => [...prev, { size: '50ml', stock: 25 }])}
                  style={{ background: 'none', border: '1px solid rgba(212,175,55,0.45)', color: '#d4af37', borderRadius: '4px', padding: '3px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
                >
                  + Add Size
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {formSizes.map((sz, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={sz.size}
                      onChange={(e) =>
                        setFormSizes((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, size: e.target.value } : item))
                        )
                      }
                      placeholder="100ml"
                      style={{ flex: 1 }}
                    />
                    <input
                      type="number"
                      value={sz.stock}
                      onChange={(e) =>
                        setFormSizes((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, stock: Number(e.target.value) } : item))
                        )
                      }
                      placeholder="Stock"
                      style={{ width: '90px' }}
                    />
                    {formSizes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setFormSizes((prev) => prev.filter((_, i) => i !== idx))}
                        style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '4px', padding: '6px 10px', cursor: 'pointer' }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>
                Product Check Pills Override (optional, comma-separated)
              </label>
              <input
                type="text"
                value={formCheckPills}
                onChange={(e) => setFormCheckPills(e.target.value)}
                placeholder="Leave blank to use Store Settings → Product Page defaults"
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0 }}>Custom &quot;Why Choose&quot; Bullets (optional override)</label>
                <button
                  type="button"
                  onClick={() => setFormWhyBullets((prev) => [...prev, { title: '', text: '' }])}
                  style={{ background: 'none', border: '1px solid rgba(212,175,55,0.45)', color: '#d4af37', borderRadius: '4px', padding: '3px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
                >
                  + Add Bullet
                </button>
              </div>
              {formWhyBullets.map((b, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={b.title}
                    onChange={(e) =>
                      setFormWhyBullets((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                      )
                    }
                    placeholder="Bold title"
                    style={{ width: '38%' }}
                  />
                  <input
                    type="text"
                    value={b.text}
                    onChange={(e) =>
                      setFormWhyBullets((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, text: e.target.value } : it))
                      )
                    }
                    placeholder="Detail description"
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => setFormWhyBullets((prev) => prev.filter((_, i) => i !== idx))}
                    style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '4px', padding: '6px 9px', cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="form-group">
              <label>Scent Journey (0–30 Min / 30m–3h / 3h+ Dry Down)</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <input
                  type="text"
                  value={formJourneyOpening}
                  onChange={(e) => setFormJourneyOpening(e.target.value)}
                  placeholder="0–30 MIN (Opening notes impression)"
                />
                <input
                  type="text"
                  value={formJourneyHeart}
                  onChange={(e) => setFormJourneyHeart(e.target.value)}
                  placeholder="30 MIN–3 HRS (Heart accord evolution)"
                />
                <input
                  type="text"
                  value={formJourneyDryDown}
                  onChange={(e) => setFormJourneyDryDown(e.target.value)}
                  placeholder="3 HRS+ (Dry down & sillage)"
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0 }}>Specifications (Key / Value)</label>
                <button
                  type="button"
                  onClick={() => setFormSpecsList((prev) => [...prev, { key: '', value: '' }])}
                  style={{ background: 'none', border: '1px solid rgba(212,175,55,0.45)', color: '#d4af37', borderRadius: '4px', padding: '3px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
                >
                  + Add Spec
                </button>
              </div>
              {formSpecsList.map((row, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) =>
                      setFormSpecsList((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, key: e.target.value } : it))
                      )
                    }
                    placeholder="e.g. Concentration"
                    style={{ width: '40%' }}
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) =>
                      setFormSpecsList((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, value: e.target.value } : it))
                      )
                    }
                    placeholder="e.g. 25% Extrait"
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={() => setFormSpecsList((prev) => prev.filter((_, i) => i !== idx))}
                    style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '4px', padding: '6px 9px', cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px', flexWrap: 'wrap' }}>
                <label style={{ margin: 0 }}>Product FAQs (Edit, Remove or Add)</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {formFaqs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormFaqs([])}
                      style={{ background: 'none', border: '1px solid rgba(239,68,68,0.35)', color: '#f87171', borderRadius: '4px', padding: '3px 8px', fontSize: '0.7rem', cursor: 'pointer' }}
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFormFaqs((prev) => [...prev, { question: '', answer: '' }])}
                    style={{ background: 'none', border: '1px solid rgba(212,175,55,0.45)', color: '#d4af37', borderRadius: '4px', padding: '3px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
                  >
                    + Add FAQ
                  </button>
                </div>
              </div>
              {formFaqs.map((faq, idx) => (
                <div key={idx} style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '10px', marginBottom: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFormFaqs((prev) =>
                          prev.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it))
                        )
                      }
                      placeholder="Question"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => setFormFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '4px', padding: '4px 9px', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFormFaqs((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, answer: e.target.value } : it))
                      )
                    }
                    placeholder="Answer"
                  />
                </div>
              ))}
            </div>

            <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.55)', padding: '10px 12px', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '6px' }}>
              Global product page badges, countdown timer, dispatch details, policies &amp; offer tickets can be edited in{' '}
              <Link href="/admin/settings?tab=Product+Page" style={{ color: '#d4af37', textDecoration: 'underline' }}>
                Store Settings → Product Page
              </Link>
              .
            </div>

            <div className="form-group">
              <label>Product Image</label>
              <div className="image-upload-wrapper">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  id="product-image-upload" 
                  style={{ display: 'none' }}
                />
                <label htmlFor="product-image-upload" className="upload-box">
                  {uploading ? (
                    <span className="spinner">Uploading...</span>
                  ) : formImageUrl ? (
                    <img src={formImageUrl} alt="Preview" className="upload-preview" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="upload-placeholder">Click to upload image</span>
                  )}
                </label>
                {formImageUrl && (
                  <p className="image-url-text">URL: {formImageUrl}</p>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Additional Images</label>
              <div className="additional-images-list">
                {formAdditionalImages.map((url, idx) => (
                  <div key={idx} className="additional-image-item">
                    <img src={url} alt={`Additional ${idx + 1}`} className="additional-preview-thumb" referrerPolicy="no-referrer" />
                    <button 
                      type="button" 
                      onClick={() => setFormAdditionalImages(prev => prev.filter((_, i) => i !== idx))}
                      className="delete-img-btn"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                
                <input 
                  type="file" 
                  accept="image/*" 
                  multiple 
                  onChange={handleAdditionalImageUpload}
                  id="additional-images-upload" 
                  style={{ display: 'none' }}
                />
                <label htmlFor="additional-images-upload" className="additional-upload-box">
                  + Add Images
                </label>
              </div>
            </div>

            {/* SEO Settings */}
            <div style={{ marginTop: 18, padding: 14, borderRadius: 6, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#d4af37', marginBottom: 10 }}>
                SEO (Search Engine Optimization)
              </div>
              <div className="form-group">
                <label>SEO Title ({formSeoTitle.length}/60 recommended)</label>
                <input
                  type="text"
                  value={formSeoTitle}
                  onChange={(e) => setFormSeoTitle(e.target.value)}
                  placeholder={formName ? `${formName} Eau de Parfum | ETERNYX` : 'Product SEO Title'}
                />
              </div>
              <div className="form-group">
                <label>Meta Description ({formSeoDescription.length}/160 recommended)</label>
                <textarea
                  rows={2}
                  value={formSeoDescription}
                  onChange={(e) => setFormSeoDescription(e.target.value)}
                  placeholder="Concise search description for Google..."
                />
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label>SEO Keywords (comma-separated)</label>
                <input
                  type="text"
                  value={formSeoKeywords}
                  onChange={(e) => setFormSeoKeywords(e.target.value)}
                  placeholder="luxury perfume, extrait de parfum, long lasting"
                />
              </div>
              <div style={{ padding: 10, borderRadius: 6, background: '#ffffff', color: '#1e293b', fontSize: '0.78rem' }}>
                <div style={{ fontSize: '0.68rem', color: '#64748b', marginBottom: 2 }}>
                  https://eternyxfragrance.com/shop/{(formName || 'product').toLowerCase().trim().replace(/\s+/g, '-')}
                </div>
                <div style={{ fontSize: '0.94rem', color: '#1a0dab', fontWeight: 500, marginBottom: 2 }}>
                  {formSeoTitle || (formName ? `${formName} Eau de Parfum | ETERNYX Luxury Fragrance` : 'ETERNYX Luxury Fragrance')}
                </div>
                <div style={{ color: '#4d5156', lineHeight: 1.4 }}>
                  {formSeoDescription || formDescription || 'Discover this luxury Extrait de Parfum by ETERNYX.'}
                </div>
              </div>
            </div>

            <div className="form-group toggle-group">
              <label>Visible on Website</label>
              <button 
                type="button"
                className={`toggle-btn ${formVisible ? 'on' : 'off'}`}
                onClick={() => setFormVisible(!formVisible)}
              >
                {formVisible ? 'Yes' : 'No'}
              </button>
            </div>

            <button type="submit" className="submit-btn" disabled={uploading || submitting}>
              {submitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .admin-loading {
          padding: 40px;
          text-align: center;
          color: rgba(255, 255, 255, 0.5);
          font-family: var(--font-sans);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        
        .admin-btn-primary {
          background: #d4af37;
          color: #000;
          padding: 10px 20px;
          border: none;
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border-radius: 2px;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }
        
        .admin-btn-primary:hover {
          opacity: 0.9;
        }

        .table-container {
          background: #111;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }

        .table-header {
          display: flex;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.4);
        }

        .table-row {
          display: flex;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.02);
          background: #111;
          transition: background 0.2s ease;
        }

        .table-row:hover {
          background: #151515;
        }

        .table-row.dragging {
          background: #1a1a1a;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(212, 175, 55, 0.3);
        }

        .th, .td {
          display: flex;
          align-items: center;
        }

        .col-drag { width: 40px; flex-shrink: 0; }
        .col-image { width: 80px; flex-shrink: 0; }
        .col-name { flex: 1; min-width: 200px; flex-direction: column; align-items: flex-start; justify-content: center; }
        .col-price { width: 100px; flex-shrink: 0; font-family: var(--font-serif); }
        .col-badge { width: 150px; flex-shrink: 0; }
        .col-status { width: 120px; flex-shrink: 0; }
        .col-actions { width: 120px; flex-shrink: 0; gap: 12px; justify-content: flex-end; }

        .drag-handle {
          color: rgba(255, 255, 255, 0.2);
          cursor: grab;
          font-size: 1.2rem;
          letter-spacing: -2px;
        }
        
        .drag-handle:active {
          cursor: grabbing;
        }

        .row-img {
          width: 48px;
          height: 48px;
          object-fit: cover;
          border-radius: 4px;
          background: #000;
        }

        .row-img-placeholder {
          width: 48px;
          height: 48px;
          border-radius: 4px;
          background: #222;
        }

        .col-name strong {
          font-family: var(--font-serif);
          font-size: 1.1rem;
          font-weight: 300;
          color: #fff;
          margin-bottom: 4px;
          letter-spacing: 0.05em;
        }

        .subtext {
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.4);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .badge-tag {
          font-size: 0.65rem;
          padding: 4px 8px;
          background: rgba(212, 175, 55, 0.1);
          color: #d4af37;
          border: 1px solid rgba(212, 175, 55, 0.3);
          border-radius: 2px;
          letter-spacing: 0.1em;
        }

        .toggle-btn {
          background: none;
          border: 1px solid;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 0.7rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .toggle-btn.on {
          color: #22c55e;
          border-color: rgba(34, 197, 94, 0.3);
          background: rgba(34, 197, 94, 0.1);
        }

        .toggle-btn.off {
          color: rgba(255, 255, 255, 0.4);
          border-color: rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.02);
        }

        .action-link {
          background: none;
          border: none;
          font-size: 0.8rem;
          cursor: pointer;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .action-link.edit {
          color: #d4af37;
        }

        .action-link.edit:hover {
          color: #fff;
        }

        .action-link.delete {
          color: rgba(239, 68, 68, 0.7);
        }

        .action-link.delete:hover {
          color: #ef4444;
        }

        .empty-state {
          padding: 40px;
          text-align: center;
          color: rgba(255, 255, 255, 0.4);
          font-style: italic;
        }

        /* Drawer Styles */
        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
          z-index: 1000;
        }

        .drawer-overlay.open {
          opacity: 1;
          visibility: visible;
        }

        .drawer-content {
          position: fixed;
          top: 0;
          right: -480px;
          width: 100%;
          max-width: 480px;
          height: 100vh;
          max-height: 100vh;
          background: #0d0d0d;
          border-left: 1px solid rgba(255, 255, 255, 0.05);
          box-shadow: -10px 0 30px rgba(0, 0, 0, 0.5);
          padding: 30px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          z-index: 1001;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          overflow-x: hidden;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: contain;
        }

        .drawer-content::-webkit-scrollbar {
          width: 6px;
        }
        .drawer-content::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.2);
        }
        .drawer-content::-webkit-scrollbar-thumb {
          background: rgba(212, 175, 55, 0.3);
          border-radius: 3px;
        }
        .drawer-content::-webkit-scrollbar-thumb:hover {
          background: rgba(212, 175, 55, 0.6);
        }

        .drawer-content.open {
          right: 0;
        }

        .drawer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 15px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          flex-shrink: 0;
        }

        .drawer-header h2 {
          font-family: var(--font-serif);
          font-size: 1.4rem;
          color: #fff;
          font-weight: 300;
          margin: 0;
          letter-spacing: 0.05em;
        }

        .close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.4);
          cursor: pointer;
          transition: color 0.2s;
          padding: 5px;
        }

        .close-btn:hover {
          color: #fff;
        }

        .drawer-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding-bottom: 40px;
          flex-shrink: 0;
        }

        .form-row {
          display: flex;
          gap: 16px;
        }

        .form-row .form-group {
          flex: 1;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.4);
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 2px;
          padding: 10px 14px;
          color: #fff;
          font-size: 0.9rem;
          font-family: var(--font-sans);
          transition: all 0.2s;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #d4af37;
          background: rgba(255, 255, 255, 0.04);
        }

        .image-upload-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .upload-box {
          height: 120px;
          border: 1px dashed rgba(255, 255, 255, 0.15);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          background: rgba(255, 255, 255, 0.01);
          overflow: hidden;
          transition: border-color 0.2s;
        }

        .upload-box:hover {
          border-color: #d4af37;
        }

        .upload-placeholder {
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.3);
        }

        .upload-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-url-text {
          font-size: 0.65rem;
          color: rgba(255, 255, 255, 0.3);
          word-break: break-all;
          margin: 0;
        }

        .toggle-group {
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .additional-images-list {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 4px;
        }

        .additional-image-item {
          position: relative;
          width: 80px;
          height: 80px;
          border-radius: 4px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: #000;
        }

        .additional-preview-thumb {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .delete-img-btn {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          color: #ef4444;
          border: none;
          font-size: 0.65rem;
          font-weight: 600;
          text-transform: uppercase;
          opacity: 0;
          cursor: pointer;
          transition: opacity 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .additional-image-item:hover .delete-img-btn {
          opacity: 1;
        }

        .additional-upload-box {
          width: 80px;
          height: 80px;
          border: 1px dashed rgba(255, 255, 255, 0.2);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
          color: rgba(255, 255, 255, 0.4);
          cursor: pointer;
          transition: border-color 0.2s;
          background: rgba(255, 255, 255, 0.01);
        }

        .additional-upload-box:hover {
          border-color: #d4af37;
          color: #fff;
        }

        .submit-btn {
          margin-top: 15px;
          background: #d4af37;
          color: #000;
          border: none;
          padding: 12px;
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border-radius: 2px;
          cursor: pointer;
          transition: opacity 0.2s;
        }

        .submit-btn:hover:not(:disabled) {
          opacity: 0.9;
        }

        .submit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
