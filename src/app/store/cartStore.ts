import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    variantId: string;
    productId: string;
    productName: string;
    brand: string;
    sizeMl: number;
    type: string;
    price: number;
    imageUrl: string;
    quantity: number;
    maxStock: number;
}

interface CartState {
    items: CartItem[];
    isOpen: boolean;
    openCart: () => void;
    closeCart: () => void;
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (variantId: string) => void;
    updateQuantity: (variantId: string, quantity: number) => void;
    clearCart: () => void;
    totalItems: () => number;
    totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,
            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false }),

            addItem: (newItem) => {
                const items = get().items;
                const existingIndex = items.findIndex((i) => i.variantId === newItem.variantId);


                if (existingIndex > -1) {
                    const updated = [...items]
                    const currentQty = updated[existingIndex].quantity
                    if (currentQty < newItem.maxStock) {
                        updated[existingIndex].quantity += 1
                        set({ items: updated, isOpen: true })
                    }
                } else if (newItem.maxStock > 0) {
                    set({
                        items: [...items, { ...newItem, quantity: 1 }],
                        isOpen: true,
                    })
                }
            },

            removeItem: (variantId) =>
                set({ items: get().items.filter((i) => i.variantId !== variantId) }),


            updateQuantity: (variantId, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(variantId)
                    return
                }
                set({
                    items: get().items.map((item) =>
                        item.variantId === variantId
                            ? { ...item, quantity: Math.min(quantity, item.maxStock) }
                            : item
                    )

                })
            },

            clearCart: () => set({ items: [] }),

            totalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),

            totalPrice: () =>
                get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),

        }),

        {
            name: 'perfume-store-cart',
            partialize: (state) => ({ items: state.items }),
        }
    )
)
