'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { WORK_SUBCATEGORIES, type WorkItem } from '@/data/work';
import { usePublicWorkCatalog } from '@/components/usePublicWorkCatalog';
import { QuoteRequestModal } from '@/components/QuoteRequestModal';
import { WHATSAPP_NUMBER } from '@/lib/contactLinks';

type FilterOption = {
  key: string;
  label: string;
  count: number;
};

type ProductFilters = {
  categories: string[];
  types: string[];
};

const EMPTY_FILTERS: ProductFilters = {
  categories: [],
  types: [],
};

function getCategoryKey(item: WorkItem) {
  return item.categoryId ?? item.category;
}

function getTypeKey(item: WorkItem) {
  const subcategory = item.subcategoryId ?? item.subcategory;
  return subcategory ? `${getCategoryKey(item)}::${subcategory}` : undefined;
}

function getWhatsAppLink(item: WorkItem) {
  const message = `Hi, I'm interested in: ${item.title}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function FilterOptions({
  options,
  selected,
  onToggle,
}: {
  options: FilterOption[];
  selected: string[];
  onToggle: (key: string, checked: boolean) => void;
}) {
  return (
    <div className="view-products__options">
      {options.map((option) => {
        const checked = selected.includes(option.key);
        return (
          <button
            type="button"
            className={`view-products__option${checked ? ' is-selected' : ''}`}
            aria-pressed={checked}
            key={option.key}
            onClick={() => onToggle(option.key, !checked)}
          >
            <span className="view-products__option-name">{option.label}</span>
            <span className="view-products__option-count">{String(option.count).padStart(2, '0')}</span>
          </button>
        );
      })}
    </div>
  );
}

function FilterGroups({
  categories,
  types,
  filters,
  onToggle,
}: {
  categories: FilterOption[];
  types: FilterOption[];
  filters: ProductFilters;
  onToggle: (facet: keyof ProductFilters, key: string, checked: boolean) => void;
}) {
  return (
    <div className="view-products__groups">
      {categories.length > 0 && (
        <details className="view-products__group">
          <summary>Category <span aria-hidden="true" /></summary>
          <FilterOptions
            options={categories}
            selected={filters.categories}
            onToggle={(key, checked) => onToggle('categories', key, checked)}
          />
        </details>
      )}
      {types.length > 0 && (
        <details className="view-products__group">
          <summary>Type <span aria-hidden="true" /></summary>
          <FilterOptions
            options={types}
            selected={filters.types}
            onToggle={(key, checked) => onToggle('types', key, checked)}
          />
        </details>
      )}
    </div>
  );
}

function ProductCard({
  item,
  index,
  onSelect,
}: {
  item: WorkItem;
  index: number;
  onSelect: (item: WorkItem) => void;
}) {
  return (
    <button
      type="button"
      className="view-products__card"
      style={{ '--i': index } as CSSProperties & { '--i': number }}
      aria-label={`View details for ${item.title}`}
      aria-haspopup="dialog"
      onClick={() => onSelect(item)}
    >
      <span className="view-products__image-wrap">
        <Image
          className="view-products__image"
          src={item.image}
          alt={item.alt}
          fill
          sizes="(max-width: 639px) calc((100vw - 52px) / 2), (max-width: 1023px) calc((100vw - 68px) / 2), (max-width: 1279px) calc((100vw - 394px) / 3), calc((min(100vw, 1280px) - 414px) / 4)"
          quality={90}
          fetchPriority={index === 0 ? 'high' : undefined}
          loading={index === 0 ? 'eager' : 'lazy'}
          unoptimized={item.image.startsWith('data:') || item.image.startsWith('https://')}
        />
      </span>
      <span className="view-products__body">
        <span className="view-products__title">{item.title}</span>
        {item.description?.trim() && (
          <span className="view-products__description">{item.description}</span>
        )}
      </span>
      <span className="view-products__footer">
        <span>View details</span>
        <span className="view-products__arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
      </span>
    </button>
  );
}

function ProductGrid({
  items,
  onClear,
  onSelect,
  filterKey,
}: {
  items: WorkItem[];
  onClear: () => void;
  onSelect: (item: WorkItem) => void;
  filterKey: string;
}) {
  if (items.length === 0) {
    return (
      <div className="view-products__empty" role="status">
        <p>No products found</p>
        <button type="button" onClick={onClear}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="view-products__grid" key={filterKey}>
      {items.map((item, index) => (
        <ProductCard key={item.slug} item={item} index={index} onSelect={onSelect} />
      ))}
    </div>
  );
}

export function ViewProducts() {
  const catalog = usePublicWorkCatalog();
  const items = catalog.items;
  const [filters, setFilters] = useState<ProductFilters>(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState<ProductFilters>(EMPTY_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null);
  const [quoteContext, setQuoteContext] = useState<WorkItem | undefined>(undefined);
  const detailDialogRef = useRef<HTMLDialogElement | null>(null);

  const categoryOptions = useMemo(() => {
    const optionMap = new Map<string, FilterOption>();
    for (const item of items) {
      const key = getCategoryKey(item);
      const existing = optionMap.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        optionMap.set(key, { key, label: item.category, count: 1 });
      }
    }

    if (!catalog.hasManagedProducts) return Array.from(optionMap.values());
    const categoryOrder = new Map(catalog.categories.map((category, index) => [category.id, index]));
    return Array.from(optionMap.values()).sort((left, right) => (
      (categoryOrder.get(left.key) ?? Number.MAX_SAFE_INTEGER)
      - (categoryOrder.get(right.key) ?? Number.MAX_SAFE_INTEGER)
    ));
  }, [catalog.categories, catalog.hasManagedProducts, items]);

  const typeOptions = useMemo(() => {
    const optionMap = new Map<string, FilterOption>();
    for (const item of items) {
      const key = getTypeKey(item);
      if (!key) continue;

      const existing = optionMap.get(key);
      if (existing) {
        existing.count += 1;
        continue;
      }

      const subcategoryId = item.subcategoryId ?? item.subcategory;
      const managedLabel = catalog.subcategories.find((subcategory) => subcategory.id === subcategoryId)?.name;
      const staticLabel = Object.entries(WORK_SUBCATEGORIES)
        .find(([category]) => category === item.category)?.[1]
        .find((subcategory) => subcategory.slug === subcategoryId)?.label;
      optionMap.set(key, {
        key,
        label: managedLabel ?? item.subcategoryLabel ?? staticLabel ?? subcategoryId ?? '',
        count: 1,
      });
    }

    if (!catalog.hasManagedProducts) return Array.from(optionMap.values());
    const subcategoryOrder = new Map(catalog.subcategories.map((subcategory, index) => [
      `${subcategory.categoryId}::${subcategory.id}`,
      index,
    ]));
    return Array.from(optionMap.values()).sort((left, right) => (
      (subcategoryOrder.get(left.key) ?? Number.MAX_SAFE_INTEGER)
      - (subcategoryOrder.get(right.key) ?? Number.MAX_SAFE_INTEGER)
    ));
  }, [catalog.hasManagedProducts, catalog.subcategories, items]);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesCategory = filters.categories.length === 0
      || filters.categories.includes(getCategoryKey(item));
    const typeKey = getTypeKey(item);
    const matchesType = filters.types.length === 0
      || (typeKey !== undefined && filters.types.includes(typeKey));
    return matchesCategory && matchesType;
  }), [filters, items]);

  const selectedFilterCount = filters.categories.length + filters.types.length;
  const filterKey = JSON.stringify(filters);
  const selectedItemIndex = selectedItem
    ? filteredItems.findIndex((item) => item.slug === selectedItem.slug)
    : -1;
  const toggleFilter = (
    current: ProductFilters,
    facet: keyof ProductFilters,
    key: string,
    checked: boolean,
  ): ProductFilters => ({
    ...current,
    [facet]: checked
      ? [...current[facet], key]
      : current[facet].filter((selected) => selected !== key),
  });

  const toggleDesktopFilter = (facet: keyof ProductFilters, key: string, checked: boolean) => {
    setFilters((current) => toggleFilter(current, facet, key, checked));
  };

  const toggleDraftFilter = (facet: keyof ProductFilters, key: string, checked: boolean) => {
    setDraftFilters((current) => toggleFilter(current, facet, key, checked));
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setDraftFilters(EMPTY_FILTERS);
  };

  const closeDetails = () => {
    if (detailDialogRef.current?.open) detailDialogRef.current.close();
    setSelectedItem(null);
  };

  const navigateDetails = (direction: -1 | 1) => {
    const nextItem = filteredItems[selectedItemIndex + direction];
    if (nextItem) setSelectedItem(nextItem);
  };

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (selectedItem && dialog && !dialog.open) dialog.showModal();
  }, [selectedItem]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [drawerOpen]);

  return (
    <div className="view-products">
      <div className="view-products__container">
        <div className="view-products__mobile-toolbar">
          <button
            type="button"
            className="view-products__filters-button"
            onClick={() => {
              setDraftFilters(filters);
              setDrawerOpen(true);
            }}
          >
            Filters
            {selectedFilterCount > 0 && (
              <span>{String(selectedFilterCount).padStart(2, '0')}</span>
            )}
          </button>
        </div>
        <div className="view-products__layout">
          <aside className="view-products__sidebar" aria-label="Product filters">
            <div className="view-products__sidebar-heading">
              <h2>Filters</h2>
              <button type="button" onClick={clearFilters}>Clear all</button>
            </div>
            <FilterGroups
              categories={categoryOptions}
              types={typeOptions}
              filters={filters}
              onToggle={toggleDesktopFilter}
            />
          </aside>

          <section className="view-products__results" aria-label="Products">
            <div className="view-products__topbar" aria-live="polite">
              <p>{filteredItems.length} products</p>
            </div>
            <ProductGrid
              items={filteredItems}
              onClear={clearFilters}
              onSelect={setSelectedItem}
              filterKey={filterKey}
            />
          </section>
        </div>
      </div>

      {drawerOpen && (
        <div className="view-products__drawer-layer">
          <button
            type="button"
            className="view-products__drawer-backdrop"
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            className="view-products__drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
          >
            <div className="view-products__drawer-header">
              <div className="view-products__sidebar-heading">
                <h2>Filters</h2>
              </div>
              <button
                type="button"
                className="view-products__drawer-close"
                aria-label="Close filters"
                onClick={() => setDrawerOpen(false)}
              >
                ×
              </button>
            </div>
            <FilterGroups
              categories={categoryOptions}
              types={typeOptions}
              filters={draftFilters}
              onToggle={toggleDraftFilter}
            />
            <div className="view-products__drawer-actions">
              <button type="button" onClick={() => setDraftFilters(EMPTY_FILTERS)}>Clear all</button>
              <button
                type="button"
                className="view-products__apply"
                onClick={() => {
                  setFilters(draftFilters);
                  setDrawerOpen(false);
                }}
              >
                Apply
              </button>
            </div>
          </aside>
        </div>
      )}

      {selectedItem && (
        <dialog
          ref={detailDialogRef}
          className="work-detail"
          aria-labelledby="view-product-detail-title"
          aria-modal="true"
          onCancel={(event) => {
            event.preventDefault();
            closeDetails();
          }}
          onClose={() => setSelectedItem(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDetails();
          }}
        >
          <div className="work-detail__content">
            <button
              type="button"
              className="work-detail__close"
              aria-label="Close product details"
              onClick={closeDetails}
            >
              ×
            </button>
            <div className={`work-detail__image-wrap${selectedItem.imageFit === 'contain' ? ' work-detail__image-wrap--showcase' : ''}`}>
              <Image
                className={`work-detail__image${selectedItem.imageFit === 'contain' ? ' work-detail__image--showcase' : ''}`}
                src={selectedItem.image}
                alt={selectedItem.alt}
                fill
                sizes="(max-width: 700px) 100vw, 56vw"
                quality={90}
                style={{ objectPosition: selectedItem.imagePosition ?? 'center' }}
                unoptimized={selectedItem.image.startsWith('data:') || selectedItem.image.startsWith('https://')}
              />
            </div>
            <div className="work-detail__body">
              <p className="work-detail__meta">{selectedItem.meta}</p>
              <h2 id="view-product-detail-title" className="work-detail__title">{selectedItem.title}</h2>
              {(selectedItem.badge || typeof selectedItem.price === 'number' || selectedItem.inStock !== undefined) && (
                <p className="work-detail__product-details">
                  {selectedItem.badge && <span>{selectedItem.badge}</span>}
                  {typeof selectedItem.price === 'number' && (
                    <span>Price {selectedItem.price.toLocaleString()}</span>
                  )}
                  {selectedItem.inStock !== undefined && (
                    <span>{selectedItem.inStock ? 'In stock' : 'Currently unavailable'}</span>
                  )}
                </p>
              )}
              {selectedItem.description && (
                <p className="work-detail__description">{selectedItem.description}</p>
              )}
              {selectedItem.specs?.filter((spec) => spec.label.trim() && spec.value.trim()).length ? (
                <dl className="work-detail__specs">
                  {selectedItem.specs
                    .filter((spec) => spec.label.trim() && spec.value.trim())
                    .map((spec) => (
                      <div className="work-detail__spec" key={spec.label}>
                        <dt>{spec.label}</dt>
                        <dd>{spec.value}</dd>
                      </div>
                    ))}
                </dl>
              ) : null}
              <div className="work-detail__actions">
                <button
                  type="button"
                  onClick={() => {
                    setQuoteContext(selectedItem);
                    closeDetails();
                  }}
                >
                  Request a quote for this <span aria-hidden="true">↗</span>
                </button>
                <a href={getWhatsAppLink(selectedItem)} target="_blank" rel="noopener noreferrer">
                  Chat on WhatsApp <span aria-hidden="true">↗</span>
                </a>
              </div>
              <nav className="work-detail__navigation" aria-label="Browse filtered products">
                <button
                  type="button"
                  aria-label="Previous product"
                  disabled={selectedItemIndex <= 0}
                  onClick={() => navigateDetails(-1)}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  aria-label="Next product"
                  disabled={selectedItemIndex < 0 || selectedItemIndex >= filteredItems.length - 1}
                  onClick={() => navigateDetails(1)}
                >
                  Next →
                </button>
              </nav>
            </div>
          </div>
        </dialog>
      )}
      {quoteContext !== undefined && (
        <QuoteRequestModal
          onClose={() => setQuoteContext(undefined)}
          initialProduct={quoteContext.title}
          initialCategory={quoteContext.category}
        />
      )}
    </div>
  );
}
