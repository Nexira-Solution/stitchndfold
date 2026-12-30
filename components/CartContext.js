'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { totalPiecesOf } from '@/lib/comboPieces';

const CartContext = createContext(null);
const STORAGE_KEY = 'lb_cart_v1';

// Uses the global Stitch & Fold <Toaster /> pill style configured in app/layout.js.
function notify(message, type = 'success') {
  if (type === 'error') return toast.error(message, { id: 'sf-cart' });
  if (type === 'info') return toast(message, { id: 'sf-cart' });
  return toast.success(message, { id: 'sf-cart' });
}

// A cart/order line is unique per product+variant+size AND per sleeve/zip/
// pant/shawl selection, and for color-pack combos per pack size + color
// breakdown (packKey) so different packs never merge into one line.
function sameLine(a, b) {
  return (
    a.productId === b.productId &&
    a.variantId === b.variantId &&
    a.size === b.size &&
    a.comboId === b.comboId &&
    (a.packKey || '') === (b.packKey || '') &&
    (a.sleeveType || '') === (b.sleeveType || '') &&
    (a.zipType || '') === (b.zipType || '') &&
    (a.pantOption?.id || '') === (b.pantOption?.id || '') &&
    (a.shawlOption?.id || '') === (b.shawlOption?.id || '')
  );
}

// Pure helper: merges one item into a list and reports what happened.
// status: 'added' | 'clamped' (added, but limited by stock) | 'blocked' (not added)
function mergeLine(list, item) {
  const idx = list.findIndex((i) => sameLine(i, item));
  const stockLimit = typeof item.stock === 'number' ? item.stock : Infinity;

  if (idx > -1) {
    const currentQty = list[idx].qty;
    if (currentQty >= stockLimit) return { list, status: 'blocked' };

    const desiredQty = currentQty + item.qty;
    const finalQty = Math.min(desiredQty, stockLimit);
    const copy = [...list];
    copy[idx] = {
      ...copy[idx],
      qty: finalQty,
      stock: stockLimit,
      price: item.price ?? copy[idx].price, // take the latest price
      pieces: item.pieces ?? copy[idx].pieces,
    };
    return { list: copy, status: finalQty < desiredQty ? 'clamped' : 'added' };
  }

  if (stockLimit <= 0) return { list, status: 'blocked' };

  const finalQty = Math.min(item.qty, stockLimit);
  return {
    list: [...list, { ...item, qty: finalQty }],
    status: finalQty < item.qty ? 'clamped' : 'added',
  };
}
// ───────────────────────────────────────────────────────────────

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Always holds the latest cart so actions can compute the result and show
  // the right toast synchronously.
  const itemsRef = useRef([]);

  const commit = useCallback((next) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) commit(parsed);
      }
    } catch {}
    setLoaded(true);
  }, [commit]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full or blocked (e.g. private mode): keep working in memory
    }
  }, [items, loaded]);

  const addItem = useCallback((item) => {
    const { list, status } = mergeLine(itemsRef.current, item);

    if (status === 'blocked') {
      notify('Sorry, this item is out of stock', 'error');
      return;
    }

    commit(list);

    if (status === 'clamped') {
      notify('Only limited stock available. Quantity adjusted', 'info');
      return;
    }

    notify('Added to cart', 'success');
  }, [commit]);

  // Adds several lines at once as a single state update, with one summary toast.
  const addItems = useCallback((newItems) => {
    let next = itemsRef.current;
    let blockedCount = 0;
    let clampedCount = 0;
    let addedCount = 0;

    for (const item of newItems) {
      const { list, status } = mergeLine(next, item);
      next = list;
      if (status === 'blocked') blockedCount++;
      else {
        addedCount++;
        if (status === 'clamped') clampedCount++;
      }
    }

    if (next !== itemsRef.current) commit(next);

    if (addedCount === 0 && blockedCount > 0) {
      notify('Sorry, those items are out of stock', 'error');
      return;
    }

    if (clampedCount > 0 || blockedCount > 0) {
      notify('Added to cart. Some quantities were limited by stock', 'info');
      return;
    }

    notify('Added to cart', 'success');
  }, [commit]);

  const updateQty = useCallback((key, qty) => {
    let hitMax = null;

    const next = itemsRef.current.map((i) => {
      if (cartKey(i) !== key) return i;
      const max = typeof i.stock === 'number' ? i.stock : Infinity;
      if (qty > max) hitMax = max;
      return { ...i, qty: Math.max(1, Math.min(qty, max)) };
    });

    commit(next);

    if (hitMax !== null) {
      notify(`Only ${hitMax} left in stock`, 'info');
    }
  }, [commit]);

  const removeItem = useCallback((key) => {
    commit(itemsRef.current.filter((i) => cartKey(i) !== key));
    notify('Removed from cart', 'info');
  }, [commit]);

  // Removes several lines at once with one toast (used when the server says
  // some lines no longer exist).
  const removeItems = useCallback((keys) => {
    if (!keys?.length) return;
    const set = new Set(keys);
    commit(itemsRef.current.filter((i) => !set.has(cartKey(i))));
    notify('Some items are no longer available and were removed', 'info');
  }, [commit]);

  // Applies server updates: updates: [{ key, price, image }]. Shows one toast if price changed.
  const syncPrices = useCallback((updates) => {
    if (!updates?.length) return;
    const map = new Map(updates.map((u) => [u.key, u]));
    let priceChanged = false;
    let anyChanged = false;

    const next = itemsRef.current.map((i) => {
      const u = map.get(cartKey(i));
      if (!u) return i;
      let lineChanged = false;
      let p = i.price;
      let img = i.image;

      if (u.price !== undefined && u.price !== i.price) {
        p = u.price;
        lineChanged = true;
        priceChanged = true;
      }
      if (u.image && !i.image) {
        img = u.image;
        lineChanged = true;
      }

      if (lineChanged) {
        anyChanged = true;
        return { ...i, price: p, image: img };
      }
      return i;
    });

    if (anyChanged) {
      commit(next);
      if (priceChanged) {
        notify('Some prices were updated', 'info');
      }
    }
  }, [commit]);

  const setItemStock = useCallback((key, stock) => {
    commit(
      itemsRef.current.map((i) => {
        if (cartKey(i) !== key) return i;
        return { ...i, stock, qty: Math.max(1, Math.min(i.qty, stock)) };
      })
    );
  }, [commit]);

  const clearCart = useCallback(() => {
    commit([]);
    notify('Cart cleared', 'info');
  }, [commit]);

  const value = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const totalPieces = totalPiecesOf(items);

    return {
      items,
      addItem,
      addItems,
      updateQty,
      removeItem,
      removeItems,
      syncPrices,
      setItemStock,
      clearCart,
      subtotal,
      count,
      totalPieces,
    };
  }, [items, addItem, addItems, updateQty, removeItem, removeItems, syncPrices, setItemStock, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function cartKey(i) {
  return [
    i.productId,
    i.variantId,
    i.size,
    i.comboId,
    i.packKey,
    i.sleeveType,
    i.zipType,
    i.pantOption?.id,
    i.shawlOption?.id,
  ].filter(Boolean).join('-');
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}