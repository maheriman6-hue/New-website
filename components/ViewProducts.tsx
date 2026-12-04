'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from 'react';
import { WORK_SUBCATEGORIES, type WorkItem } from '@/data/work';
import { getPendingProductSamples } from '@/data/product-samples';
import { workArticleHref } from '@/data/work-articles';
import { usePublicWorkCatalog } from '@/components/usePublicWorkCatalog';
import { QuoteRequestModal } from '@/components/QuoteRequestModal';
import { WHATSAPP_NUMBER } from '@/lib/contactLinks';

type FilterOption = {
  key: string;
  label: string;
  count: number;
};

type TypeOption = FilterOption & { categoryKey: string };

type ProductSelection = {
  categoryKey: string;
  typeKey?: string;
};

function getCategoryKey(item: WorkItem) {
  return item.categoryId ?? item.category;
}

function getTypeKey(item: WorkItem) {
  const subcategory = item.subcategoryId ?? item.subcategory;
  return subcategory ? `${getCategoryKey(item)}::${subcategory}` : undefined;
}

function taxonomySlug(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function shuffledRank(slug: string) {
  let hash = 2166136261;
  for (let index = 0; index < slug.length; index++) {
    hash = Math.imul(hash ^ slug.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

let browserShuffleSeed: string | undefined;
const readShuffleSeed = () => browserShuffleSeed ??= Math.random().toString(36);
const readServerShuffleSeed = () => '';
const subscribeToShuffleSeed = () => () => {};

function mixProducts(items: WorkItem[], groupKey: (item: WorkItem) => string, seed: string) {
  const newest = items.reduce<WorkItem | undefined>((latest, item) => (
    item.createdAt !== undefined && (
      latest === undefined || item.createdAt > (latest.createdAt ?? 0)
      || (item.createdAt === latest.createdAt && (item.order ?? 0) > (latest.order ?? 0))
    ) ? item : latest
  ), undefined);

  const shuffled = items.filter((item) => item !== newest).sort((left, right) =>
    shuffledRank(`${left.slug}:${seed}`) - shuffledRank(`${right.slug}:${seed}`));
  const groups = new Map<string, WorkItem[]>();
  for (const item of shuffled) {
    const key = groupKey(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }

  const firstGroupKey = newest ? groupKey(newest) : undefined;
  const firstGroup = firstGroupKey === undefined ? undefined : groups.get(firstGroupKey);
  if (firstGroupKey !== undefined && firstGroup) {
    groups.delete(firstGroupKey);
    groups.set(firstGroupKey, firstGroup);
  }

  const queues = Array.from(groups.values());
  const mixed = newest ? [newest] : [];
  for (let index = 0; mixed.length < items.length; index++) {
    for (const group of queues) {
      if (group[index]) mixed.push(group[index]);
    }
  }
  return mixed;
}

function getWhatsAppLink(item: WorkItem) {
  const message = `Hi, I'm interested in: ${item.title}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function BrowseOption({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="view-products__option"
      aria-pressed={active}
      onClick={onClick}
    >
      <span className="view-products__option-name">{label}</span>
      <span className="view-products__option-count" aria-hidden="true">{count}</span>
    </button>
  );
}

function BrowseCategories({
  categories,
  types,
  total,
  selection,
  onSelect,
}: {
  categories: FilterOption[];
  types: TypeOption[];
  total: number;
  selection: ProductSelection | null;
  onSelect: (selection: ProductSelection | null) => void;
}) {
  const groupName = useId();

  return (
    <nav className="view-products__groups" aria-label="Product categories">
      <BrowseOption label="All products" count={total} active={!selection} onClick={() => onSelect(null)} />
      {categories.map((category) => {
        const categoryTypes = types.filter((type) => type.categoryKey === category.key);
        const active = selection?.categoryKey === category.key;
        const selectCategory = () => onSelect({ categoryKey: category.key });

        if (categoryTypes.length === 0) {
          return (
            <BrowseOption key={category.key} label={category.label} count={category.count}
              active={active} onClick={selectCategory} />
          );
        }

        return (
          <details className="view-products__group" key={category.key} name={groupName} open={active}>
            <summary className={`view-products__option${active ? ' is-current' : ''}`}>
              <span className="view-products__option-name">{category.label}</span>
              <span className="view-products__option-count" aria-hidden="true">{category.count}</span>
              <span className="view-products__chevron" aria-hidden="true" />
            </summary>
            <div className="view-products__options">
              <BrowseOption label={`All ${category.label}`} count={category.count}
                active={active && !selection?.typeKey} onClick={selectCategory} />
              {categoryTypes.map((type) => (
                <BrowseOption key={type.key} label={type.label} count={type.count}
                  active={selection?.typeKey === type.key}
                  onClick={() => onSelect({ categoryKey: category.key, typeKey: type.key })} />
              ))}
            </div>
          </details>
        );
      })}
    </nav>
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
          className={`view-products__image${item.imageFit === 'contain' ? ' view-products__image--contain' : ''}`}
          src={item.image}
          alt={item.alt}
          fill
          sizes="(max-width: 639px) calc((100vw - 52px) / 2), (max-width: 1023px) calc((100vw - 68px) / 2), (max-width: 1279px) calc((100vw - 394px) / 3), calc((min(100vw, 1280px) - 414px) / 4)"
          quality={90}
          fetchPriority={index === 0 ? 'high' : undefined}
          loading={index === 0 ? 'eager' : 'lazy'}
          style={{ objectPosition: item.imagePosition }}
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
  const shuffleSeed = useSyncExternalStore(subscribeToShuffleSeed, readShuffleSeed, readServerShuffleSeed);
  const items = useMemo(() => {
    const existingSlugs = new Set(catalog.items.map((item) => item.slug));
    const pendingSamples = getPendingProductSamples(catalog.sampleImportVersion);
    const samples = pendingSamples.filter((sample) => !existingSlugs.has(sample.slug)).map((sample) => {
      if (!catalog.hasManagedProducts) return sample;
      const categorySlug = taxonomySlug(sample.category);
      const category = catalog.categories.find((entry) =>
        entry.slug === categorySlug || taxonomySlug(entry.name) === categorySlug);
      if (!category) return sample;
      const subcategory = catalog.subcategories.find((entry) => entry.categoryId === category.id && (
        entry.slug === sample.subcategory || taxonomySlug(entry.name) === taxonomySlug(sample.subcategoryLabel ?? '')
      ));
      return {
        ...sample,
        category: category.name,
        categoryId: category.id,
        subcategoryId: subcategory?.id,
        subcategoryLabel: subcategory?.name ?? sample.subcategoryLabel,
      };
    });
    return [...samples, ...catalog.items];
  }, [catalog.items, catalog.categories, catalog.subcategories, catalog.hasManagedProducts, catalog.sampleImportVersion]);
  const [selection, setSelection] = useState<ProductSelection | null>(null);
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<WorkItem | null>(null);
  const [quoteContext, setQuoteContext] = useState<WorkItem | undefined>(undefined);
  const resultsRef = useRef<HTMLElement | null>(null);
  const browseDialogRef = useRef<HTMLDialogElement | null>(null);
  const detailDialogRef = useRef<HTMLDialogElement | null>(null);
  const detailSwipeStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const detailSwipeDirection = useRef<-1 | 1 | null>(null);
  const detailContentRef = useRef<HTMLDivElement | null>(null);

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
    const optionMap = new Map<string, TypeOption>();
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
        categoryKey: getCategoryKey(item),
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

  const activeCategory = categoryOptions.find((category) => category.key === selection?.categoryKey);
  const activeType = typeOptions.find((type) => type.key === selection?.typeKey);
  const activeSelection = activeCategory ? selection : null;
  const selectionLabel = activeType?.label ?? activeCategory?.label ?? 'All products';
  const categorySlug = taxonomySlug(activeCategory?.label ?? '');
  const mixCategories = !activeCategory;
  const mixSubcategories = !activeType && (categorySlug === 'streetwear' || categorySlug === 'sportswear');
  const isStreetwearCaps = categorySlug === 'streetwear'
    && taxonomySlug(activeType?.label ?? '') === 'caps';
  const filteredItems = useMemo(() => {
    const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = items.filter((item) => {
      if (activeSelection && getCategoryKey(item) !== activeSelection.categoryKey) return false;
      if (activeType && getTypeKey(item) !== activeType.key) return false;
      if (terms.length === 0) return true;
      const typeLabel = typeOptions.find((type) => type.key === getTypeKey(item))?.label;
      const searchable = [
        item.title, item.category, typeLabel, item.description, item.meta,
        ...(item.specs?.map((spec) => spec.value) ?? []),
      ].join(' ').toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
    if (mixCategories) return mixProducts(matches, getCategoryKey, shuffleSeed);
    if (mixSubcategories) return mixProducts(matches, (item) => getTypeKey(item) ?? '', shuffleSeed);
    if (isStreetwearCaps) matches.sort((left, right) => shuffledRank(left.slug) - shuffledRank(right.slug));
    return matches;
  }, [activeSelection, activeType, isStreetwearCaps, items, mixCategories, mixSubcategories, search, shuffleSeed, typeOptions]);

  const filterKey = activeType?.key ?? activeCategory?.key ?? 'all';
  const categoryItems = selectedItem
    ? items.filter((item) => getCategoryKey(item) === getCategoryKey(selectedItem))
    : [];
  const selectedType = selectedItem ? getTypeKey(selectedItem) : undefined;
  const relatedItems = categoryItems.filter((item) => item.slug !== selectedItem?.slug);
  const sameType = selectedType ? relatedItems.filter((item) => getTypeKey(item) === selectedType) : [];
  const recommendations = [...sameType, ...relatedItems.filter((item) => !sameType.includes(item))].slice(0, 3);
  const detailItems = filteredItems.some((item) => item.slug === selectedItem?.slug) ? filteredItems : categoryItems;
  const selectedItemIndex = detailItems.findIndex((item) => item.slug === selectedItem?.slug);
  const selectedSpecs = selectedItem?.specs?.filter(({ label, value }) => label.trim() && value.trim()) ?? [];
  const isPuffPrint = selectedItem && [selectedItem.title, ...selectedSpecs.map(({ value }) => value)]
    .some((value) => /\bpuff[\s-]+print/i.test(value));
  const processArticle = selectedItem?.processArticle === 'none'
    ? undefined
    : selectedItem?.processArticle ?? (isPuffPrint ? 'puff-printing' : undefined);

  const selectCategory = (nextSelection: ProductSelection | null) => {
    setSelection(nextSelection);
    if (!nextSelection) setSearch('');
    browseDialogRef.current?.close();
    const results = resultsRef.current;
    if (results && results.getBoundingClientRect().top < 96) {
      results.scrollIntoView({ block: 'start' });
    }
  };

  const clearFilters = () => {
    setSelection(null);
    setSearch('');
  };

  const closeDetails = () => {
    detailSwipeStart.current = null;
    if (detailDialogRef.current?.open) detailDialogRef.current.close();
    setSelectedItem(null);
  };

  const showProductDetails = (item: WorkItem) => {
    setSelectedItem(item);
    detailDialogRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateDetails = (direction: -1 | 1, source: 'button' | 'swipe' = 'button') => {
    if (selectedItemIndex < 0) return;
    const nextItem = detailItems[selectedItemIndex + direction];
    if (!nextItem) return;
    detailSwipeDirection.current = source === 'swipe' ? direction : null;
    showProductDetails(nextItem);
  };

  const startDetailSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'touch') return;
    detailSwipeStart.current = null;
    if (!event.isPrimary || !window.matchMedia('(max-width: 700px)').matches) return;
    if (event.target instanceof Element && event.target.closest('button, a')) return;

    detailSwipeStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  };

  const finishDetailSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = detailSwipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    detailSwipeStart.current = null;

    const horizontal = event.clientX - start.x;
    const vertical = event.clientY - start.y;
    if (Math.abs(horizontal) < 50 || Math.abs(horizontal) < Math.abs(vertical) * 1.5) return;
    navigateDetails(horizontal < 0 ? 1 : -1, 'swipe');
  };

  useLayoutEffect(() => {
    const direction = detailSwipeDirection.current;
    detailSwipeDirection.current = null;
    const content = detailContentRef.current;
    if (!direction || !content?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animation = content.animate(
      [
        { transform: `translateX(${direction * 24}px)`, opacity: 0.65 },
        { transform: 'translateX(0)', opacity: 1 },
      ],
      { duration: 220, easing: 'ease-out' },
    );
    return () => animation.cancel();
  }, [selectedItem]);

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (selectedItem && dialog && !dialog.open) dialog.showModal();
  }, [selectedItem]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (desktop.matches) browseDialogRef.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <div className="view-products">
      <div className="view-products__container">
        <div className="view-products__layout">
          <aside className="view-products__sidebar" aria-label="Browse products" data-lenis-prevent>
            <div className="view-products__sidebar-heading">
              <h2>Browse products</h2>
            </div>
            <BrowseCategories
              categories={categoryOptions}
              types={typeOptions}
              total={items.length}
              selection={activeSelection}
              onSelect={selectCategory}
            />
          </aside>

          <section ref={resultsRef} className="view-products__results" aria-label="Products">
            <div className="view-products__topbar">
              <div className="view-products__results-summary" aria-live="polite">
                <h2>{selectionLabel}</h2>
                <p>{filteredItems.length} {filteredItems.length === 1 ? 'product' : 'products'}</p>
              </div>
              <button
                type="button"
                className="view-products__filters-button"
                aria-haspopup="dialog"
                onClick={() => browseDialogRef.current?.showModal()}
              >
                Categories <span className="view-products__chevron" aria-hidden="true" />
              </button>
              <input
                className="view-products__search"
                type="search"
                aria-label="Search products"
                placeholder="Search products"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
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

      <dialog
        ref={browseDialogRef}
        className="view-products__drawer"
        aria-labelledby="view-products-browse-title"
        data-lenis-prevent
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="view-products__drawer-content">
          <div className="view-products__sidebar-heading">
            <h2 id="view-products-browse-title">Browse products</h2>
            <button
              type="button"
              className="view-products__drawer-close"
              aria-label="Close categories"
              onClick={() => browseDialogRef.current?.close()}
            >
              ×
            </button>
          </div>
          <BrowseCategories
            categories={categoryOptions}
            types={typeOptions}
            total={items.length}
            selection={activeSelection}
            onSelect={selectCategory}
          />
        </div>
      </dialog>

      {selectedItem && (
        <dialog
          ref={detailDialogRef}
          className="work-detail view-product-detail"
          data-lenis-prevent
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
          <div
            ref={detailContentRef}
            className="work-detail__content"
            onPointerDown={startDetailSwipe}
            onPointerUp={finishDetailSwipe}
            onPointerCancel={() => { detailSwipeStart.current = null; }}
          >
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
                sizes="(max-width: 700px) calc(100vw - 4rem), (max-width: 1060px) 42vw, 430px"
                quality={90}
                style={{ objectPosition: selectedItem.imagePosition ?? 'center' }}
                unoptimized={selectedItem.image.startsWith('/media/products/')
                  || selectedItem.image.startsWith('data:') || selectedItem.image.startsWith('https://')}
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
              {selectedSpecs.length > 0 && (
                <section className="view-product-detail__specifications" aria-label="Specifications">
                  <h3>Specifications</h3>
                  <dl className="work-detail__specs">
                    {selectedSpecs.map(({ label, value }) => (
                      <div className="work-detail__spec" key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              <div className="work-detail__actions">
                <button
                  type="button"
                  onClick={() => {
                    setQuoteContext(selectedItem);
                    closeDetails();
                  }}
                >
                  Request a quote <span aria-hidden="true">↗</span>
                </button>
                <a href={getWhatsAppLink(selectedItem)} target="_blank" rel="noopener noreferrer">
                  Chat on WhatsApp <span aria-hidden="true">↗</span>
                </a>
              </div>
              {processArticle && (
                <Link className="view-product-detail__article" href={workArticleHref(processArticle)} onClick={closeDetails}>
                  Read the process article <span aria-hidden="true">↗</span>
                </Link>
              )}
              <nav className="work-detail__navigation" aria-label="Browse products">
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
                  disabled={selectedItemIndex < 0 || selectedItemIndex >= detailItems.length - 1}
                  onClick={() => navigateDetails(1)}
                >
                  Next →
                </button>
              </nav>
              {recommendations.length > 0 && (
                <section className="view-product-detail__related" aria-labelledby="related-products-title">
                  <h3 id="related-products-title">More {selectedItem.category}</h3>
                  <ul>
                    {recommendations.map((item) => (
                      <li key={item.slug}>
                        <button type="button" onClick={() => showProductDetails(item)}>
                          <span className={item.imageFit === 'contain' ? 'is-cutout' : undefined}>
                            <Image src={item.image} alt="" fill sizes="46px"
                              unoptimized={item.image.startsWith('data:') || item.image.startsWith('https://')} />
                          </span>
                          {item.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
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
