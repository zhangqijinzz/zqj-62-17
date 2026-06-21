import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  StreetArchive,
  MovingRecord,
  CityStory,
  IdentityCard,
  UserProfile,
  PackedItem,
  Favorite,
} from '@/types'
import { cityStories as initialCityStories } from '@/data/cityStories'

interface AppState {
  profile: UserProfile
  archives: StreetArchive[]
  movingRecords: MovingRecord[]
  currentPackingItems: PackedItem[]
  cityStories: CityStory[]
  identityCards: IdentityCard[]
  favorites: Favorite[]
  setProfile: (profile: UserProfile) => void
  addArchive: (archive: StreetArchive) => void
  removeArchive: (id: string) => void
  batchRemoveArchives: (ids: string[]) => void
  addMovingRecord: (record: MovingRecord) => void
  setCurrentPackingItems: (items: PackedItem[]) => void
  unlockStory: (storyId: string) => void
  addIdentityCard: (card: IdentityCard) => void
  addFavorite: (name: string) => void
  removeFavorite: (id: string) => void
  renameFavorite: (id: string, name: string) => void
  addArchiveToFavorite: (favoriteId: string, archiveId: string) => void
  removeArchiveFromFavorite: (favoriteId: string, archiveId: string) => void
  batchAddArchiveToFavorite: (favoriteId: string, archiveIds: string[]) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: {
        nickname: '流动少年',
        avatar: '🧑',
      },
      archives: [],
      movingRecords: [],
      currentPackingItems: [],
      cityStories: initialCityStories,
      identityCards: [],
      favorites: [],
      setProfile: (profile) => set({ profile }),
      addArchive: (archive) =>
        set((state) => ({ archives: [archive, ...state.archives] })),
      removeArchive: (id) =>
        set((state) => ({
          archives: state.archives.filter((a) => a.id !== id),
          favorites: state.favorites.map((f) => ({
            ...f,
            archiveIds: f.archiveIds.filter((aid) => aid !== id),
          })),
        })),
      batchRemoveArchives: (ids) =>
        set((state) => ({
          archives: state.archives.filter((a) => !ids.includes(a.id)),
          favorites: state.favorites.map((f) => ({
            ...f,
            archiveIds: f.archiveIds.filter((aid) => !ids.includes(aid)),
          })),
        })),
      addMovingRecord: (record) =>
        set((state) => ({ movingRecords: [record, ...state.movingRecords] })),
      setCurrentPackingItems: (items) => set({ currentPackingItems: items }),
      unlockStory: (storyId) =>
        set((state) => ({
          cityStories: state.cityStories.map((s) =>
            s.id === storyId ? { ...s, unlocked: true } : s,
          ),
        })),
      addIdentityCard: (card) =>
        set((state) => ({ identityCards: [card, ...state.identityCards] })),
      addFavorite: (name) =>
        set((state) => ({
          favorites: [
            ...state.favorites,
            {
              id: `fav_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
              name,
              archiveIds: [],
              createdAt: Date.now(),
            },
          ],
        })),
      removeFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.filter((f) => f.id !== id),
        })),
      renameFavorite: (id, name) =>
        set((state) => ({
          favorites: state.favorites.map((f) =>
            f.id === id ? { ...f, name } : f,
          ),
        })),
      addArchiveToFavorite: (favoriteId, archiveId) =>
        set((state) => ({
          favorites: state.favorites.map((f) =>
            f.id === favoriteId && !f.archiveIds.includes(archiveId)
              ? { ...f, archiveIds: [...f.archiveIds, archiveId] }
              : f,
          ),
        })),
      removeArchiveFromFavorite: (favoriteId, archiveId) =>
        set((state) => ({
          favorites: state.favorites.map((f) =>
            f.id === favoriteId
              ? { ...f, archiveIds: f.archiveIds.filter((id) => id !== archiveId) }
              : f,
          ),
        })),
      batchAddArchiveToFavorite: (favoriteId, archiveIds) =>
        set((state) => ({
          favorites: state.favorites.map((f) =>
            f.id === favoriteId
              ? {
                  ...f,
                  archiveIds: [
                    ...new Set([...f.archiveIds, ...archiveIds]),
                  ],
                }
              : f,
          ),
        })),
    }),
    {
      name: 'street-museum-storage',
    },
  ),
)
