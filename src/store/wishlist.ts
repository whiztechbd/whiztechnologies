import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState {
  savedIds: number[];
  toggleSaved: (productId: number) => boolean;
  isSaved: (productId: number) => boolean;
  clearSaved: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      savedIds: [],
      toggleSaved: (productId) => {
        const exists = get().savedIds.includes(productId);
        if (exists) {
          set((state) => ({
            savedIds: state.savedIds.filter((id) => id !== productId),
          }));
          return false;
        } else {
          set((state) => ({
            savedIds: [...state.savedIds, productId],
          }));
          return true;
        }
      },
      isSaved: (productId) => get().savedIds.includes(productId),
      clearSaved: () => set({ savedIds: [] }),
    }),
    {
      name: 'whiz-wishlist-storage',
    }
  )
);
