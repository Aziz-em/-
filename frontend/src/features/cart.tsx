import React, { createContext, useContext, useMemo, useState } from 'react'

export type CartItem = { productId: number; name: string; price: number; qty: number; imagePath?: string | null }

type Ctx = {
  items: CartItem[]
  add: (p: { id: number; name: string; price: number; imagePath?: string | null }) => void
  setQty: (productId: number, qty: number) => void
  remove: (productId: number) => void
  clear: () => void
  total: number
  count: number
}

const CartCtx = createContext<Ctx>(null!)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const add = (p: { id: number; name: string; price: number; imagePath?: string | null }) => {
    setItems(cur => {
      const i = cur.findIndex(x => x.productId === p.id)
      if (i >= 0) {
        const n = [...cur]
        n[i] = { ...n[i], qty: n[i].qty + 1 }
        return n
      }
      return [...cur, { productId: p.id, name: p.name, price: p.price, qty: 1, imagePath: p.imagePath }]
    })
  }

  const setQty = (productId: number, qty: number) => {
    if (qty < 1) {
      setItems(cur => cur.filter(x => x.productId !== productId))
      return
    }
    setItems(cur => cur.map(x => x.productId === productId ? { ...x, qty } : x))
  }

  const remove = (productId: number) => setItems(cur => cur.filter(x => x.productId !== productId))
  const clear = () => setItems([])
  const total = items.reduce((s, x) => s + x.price * x.qty, 0)
  const count = items.reduce((s, x) => s + x.qty, 0)

  const v = useMemo(() => ({ items, add, setQty, remove, clear, total, count }), [items])
  return <CartCtx.Provider value={v}>{children}</CartCtx.Provider>
}

export const useCart = () => useContext(CartCtx)
