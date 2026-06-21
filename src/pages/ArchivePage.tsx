import { useState, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Trash2,
  Search,
  X,
  Check,
  FolderPlus,
  Folder,
  Star,
  CheckSquare,
  Square,
  Heart,
  MoreHorizontal,
  Edit3,
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'
import Tape from '@/components/Tape'
import { useAppStore } from '@/store/useAppStore'
import type { StreetCategory, StreetArchive } from '@/types'

const categoryColors: Record<StreetCategory, string> = {
  '招牌': 'bg-neon-orange',
  '涂鸦': 'bg-neon-pink',
  '小广告': 'bg-electric-teal',
  '方言标语': 'bg-alley-green text-white',
  '其他': 'bg-earth-brown text-white',
}

const allCategories: StreetCategory[] = ['招牌', '涂鸦', '小广告', '方言标语', '其他']

type ViewMode = 'all' | 'favorites' | 'favorite'

export default function ArchivePage() {
  const archives = useAppStore((state) => state.archives)
  const favorites = useAppStore((state) => state.favorites)
  const removeArchive = useAppStore((state) => state.removeArchive)
  const batchRemoveArchives = useAppStore((state) => state.batchRemoveArchives)
  const addFavorite = useAppStore((state) => state.addFavorite)
  const removeFavorite = useAppStore((state) => state.removeFavorite)
  const renameFavorite = useAppStore((state) => state.renameFavorite)
  const addArchiveToFavorite = useAppStore((state) => state.addArchiveToFavorite)
  const removeArchiveFromFavorite = useAppStore((state) => state.removeArchiveFromFavorite)
  const batchAddArchiveToFavorite = useAppStore((state) => state.batchAddArchiveToFavorite)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<StreetCategory | 'all'>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('all')
  const [currentFavoriteId, setCurrentFavoriteId] = useState<string | null>(null)
  const [isSelectMode, setIsSelectMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showNewFavoriteModal, setShowNewFavoriteModal] = useState(false)
  const [showAddToFavoriteModal, setShowAddToFavoriteModal] = useState(false)
  const [newFavoriteName, setNewFavoriteName] = useState('')
  const [renamingFavoriteId, setRenamingFavoriteId] = useState<string | null>(null)
  const [renameInput, setRenameInput] = useState('')
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentFavorite = useMemo(
    () => favorites.find((f) => f.id === currentFavoriteId),
    [favorites, currentFavoriteId],
  )

  const filteredArchives = useMemo(() => {
    let result = [...archives]

    if (viewMode === 'favorite' && currentFavorite) {
      result = result.filter((a) => currentFavorite.archiveIds.includes(a.id))
    }

    if (selectedCategory !== 'all') {
      result = result.filter((a) => a.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase()
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(query) ||
          a.story.toLowerCase().includes(query),
      )
    }

    return result
  }, [archives, selectedCategory, searchQuery, viewMode, currentFavorite])

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const selectAll = () => {
    if (selectedIds.size === filteredArchives.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredArchives.map((a) => a.id)))
    }
  }

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return
    if (!confirm(`确定要删除选中的 ${selectedIds.size} 条档案吗？`)) return
    batchRemoveArchives(Array.from(selectedIds))
    setSelectedIds(new Set())
    setIsSelectMode(false)
  }

  const handleDeleteArchive = (id: string) => {
    if (isSelectMode) return
    if (!confirm('确定要删除这条档案吗？')) return
    removeArchive(id)
  }

  const handleLongPressStart = (id: string) => {
    if (isSelectMode) return
    longPressTimerRef.current = setTimeout(() => {
      setIsSelectMode(true)
      setSelectedIds(new Set([id]))
    }, 500)
  }

  const handleLongPressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const handleCreateFavorite = () => {
    if (!newFavoriteName.trim()) return
    addFavorite(newFavoriteName.trim())
    setNewFavoriteName('')
    setShowNewFavoriteModal(false)
  }

  const handleAddToFavorite = (favoriteId: string) => {
    if (selectedIds.size > 0) {
      batchAddArchiveToFavorite(favoriteId, Array.from(selectedIds))
      setSelectedIds(new Set())
      setIsSelectMode(false)
    }
    setShowAddToFavoriteModal(false)
  }

  const handleRemoveFavorite = () => {
    if (!currentFavorite) return
    if (!confirm(`确定要删除收藏夹"${currentFavorite.name}"吗？\n（档案不会被删除）`)) return
    removeFavorite(currentFavorite.id)
    setCurrentFavoriteId(null)
    setViewMode('all')
  }

  const handleStartRename = () => {
    if (!currentFavorite) return
    setRenamingFavoriteId(currentFavorite.id)
    setRenameInput(currentFavorite.name)
  }

  const handleRenameSubmit = () => {
    if (!renamingFavoriteId || !renameInput.trim()) return
    renameFavorite(renamingFavoriteId, renameInput.trim())
    setRenamingFavoriteId(null)
    setRenameInput('')
  }

  const handleToggleArchiveFavorite = (archiveId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!currentFavorite) return
    if (currentFavorite.archiveIds.includes(archiveId)) {
      removeArchiveFromFavorite(currentFavorite.id, archiveId)
    } else {
      addArchiveToFavorite(currentFavorite.id, archiveId)
    }
  }

  const isArchiveInFavorite = (archiveId: string) => {
    if (!currentFavorite) return false
    return currentFavorite.archiveIds.includes(archiveId)
  }

  const handleBack = () => {
    if (isSelectMode) {
      setIsSelectMode(false)
      setSelectedIds(new Set())
    } else if (viewMode === 'favorite') {
      setViewMode('all')
      setCurrentFavoriteId(null)
    }
  }

  const getEmptyState = () => {
    if (viewMode === 'favorite' && currentFavorite && currentFavorite.archiveIds.length === 0) {
      return {
        icon: '📂',
        title: '收藏夹是空的',
        desc: '从全部档案中勾选添加吧！',
        showBack: true,
        actionText: '去全部档案',
        actionOnClick: () => {
          setViewMode('all')
          setCurrentFavoriteId(null)
        },
      }
    }

    if (searchQuery || selectedCategory !== 'all') {
      return {
        icon: '🔍',
        title: '没有找到匹配的档案',
        desc: '试试其他关键词或分类',
        showBack: false,
        actionText: '清除筛选',
        actionOnClick: () => {
          setSearchQuery('')
          setSelectedCategory('all')
        },
      }
    }

    return {
      icon: '📭',
      title: '档案夹是空的',
      desc: '快去扫描一些街头元素吧！',
      showBack: true,
      actionText: '📸 去扫描',
      actionOnClick: null,
    }
  }

  const emptyState = getEmptyState()

  const canSelectAll = filteredArchives.length > 0

  return (
    <PageWrapper>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {(viewMode === 'favorite' || isSelectMode) ? (
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border-3 border-ink-black font-bold text-ink-black"
                style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
              >
                <ArrowLeft size={18} />
                返回
              </button>
            ) : (
              <Link
                to="/scanner"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border-3 border-ink-black font-bold text-ink-black"
                style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
              >
                <ArrowLeft size={18} />
                返回扫描仪
              </Link>
            )}
            {renamingFavoriteId ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit()}
                  onBlur={handleRenameSubmit}
                  autoFocus
                  className="px-3 py-1 border-2 border-ink-black text-ink-black handwritten text-xl md:text-2xl bg-white"
                />
                <button
                  onClick={handleRenameSubmit}
                  className="p-1 bg-neon-orange text-white border-2 border-ink-black"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                >
                  <Check size={18} />
                </button>
              </div>
            ) : (
              <h1 className="handwritten text-3xl md:text-4xl text-ink-black">
                {viewMode === 'favorite' && currentFavorite ? (
                  <span className="flex items-center gap-2">
                    <Star className="text-neon-orange" size={28} />
                    {currentFavorite.name}
                    <span className="text-lg text-ink-black/50">({currentFavorite.archiveIds.length})</span>
                  </span>
                ) : (
                  <>📁 我的街头档案 ({archives.length})</>
                )}
              </h1>
            )}
          </div>
          <div className="flex items-center gap-2">
            {viewMode === 'favorite' && currentFavorite && !isSelectMode && (
              <>
                <button
                  onClick={handleStartRename}
                  className="p-2 bg-white border-2 border-ink-black"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                  title="重命名"
                >
                  <Edit3 size={18} />
                </button>
                <button
                  onClick={handleRemoveFavorite}
                  className="p-2 bg-neon-pink text-white border-2 border-ink-black"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                  title="删除收藏夹"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-black/40" />
            <input
              type="text"
              placeholder="搜索标题或故事内容..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2 bg-white border-3 border-ink-black font-medium text-ink-black placeholder:text-ink-black/30"
              style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-black/40 hover:text-ink-black"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-sm font-bold border-2 border-ink-black transition-all ${
                selectedCategory === 'all'
                  ? 'bg-ink-black text-white'
                  : 'bg-white text-ink-black'
              }`}
              style={{ boxShadow: selectedCategory === 'all' ? 'none' : '2px 2px 0 #1A1A1A' }}
            >
              全部
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-sm font-bold border-2 border-ink-black transition-all ${
                  selectedCategory === cat
                    ? `${categoryColors[cat]} text-white`
                    : 'bg-white text-ink-black'
                }`}
                style={{ boxShadow: selectedCategory === cat ? 'none' : '2px 2px 0 #1A1A1A' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => {
              setViewMode('all')
              setCurrentFavoriteId(null)
            }}
            className={`px-4 py-2 font-bold border-2 border-ink-black transition-all flex items-center gap-2 ${
              viewMode === 'all' ? 'bg-electric-teal text-white' : 'bg-white text-ink-black'
            }`}
            style={{ boxShadow: viewMode === 'all' ? 'none' : '2px 2px 0 #1A1A1A' }}
          >
            <Folder size={16} />
            全部档案
          </button>

          <button
            onClick={() => setShowNewFavoriteModal(true)}
            className="px-4 py-2 font-bold border-2 border-ink-black bg-neon-orange text-white flex items-center gap-2"
            style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
          >
            <FolderPlus size={16} />
            新建收藏夹
          </button>

          {favorites.map((fav) => (
            <button
              key={fav.id}
              onClick={() => {
                setViewMode('favorite')
                setCurrentFavoriteId(fav.id)
                setSelectedIds(new Set())
                setIsSelectMode(false)
              }}
              className={`px-4 py-2 font-bold border-2 border-ink-black transition-all flex items-center gap-2 ${
                viewMode === 'favorite' && currentFavoriteId === fav.id
                  ? 'bg-neon-pink text-white'
                  : 'bg-white text-ink-black'
              }`}
              style={{
                boxShadow:
                  viewMode === 'favorite' && currentFavoriteId === fav.id
                    ? 'none'
                    : '2px 2px 0 #1A1A1A',
              }}
            >
              <Star size={16} />
              {fav.name}
              <span className="text-xs opacity-70">({fav.archiveIds.length})</span>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {(isSelectMode || selectedIds.size > 0) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center justify-between gap-4 mb-4 p-3 bg-white border-3 border-ink-black overflow-hidden"
              style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={selectAll}
                  disabled={!canSelectAll}
                  className="flex items-center gap-2 font-bold text-ink-black disabled:opacity-40"
                >
                  {canSelectAll && selectedIds.size === filteredArchives.length ? (
                    <CheckSquare size={20} />
                  ) : (
                    <Square size={20} />
                  )}
                  全选
                </button>
                <span className="text-ink-black/60 text-sm">
                  已选 {selectedIds.size} 项
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddToFavoriteModal(true)}
                  disabled={selectedIds.size === 0}
                  className="px-4 py-2 font-bold border-2 border-ink-black bg-neon-orange text-white flex items-center gap-2 disabled:opacity-40"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                >
                  <Heart size={16} />
                  加入收藏夹
                </button>
                <button
                  onClick={handleBatchDelete}
                  disabled={selectedIds.size === 0}
                  className="px-4 py-2 font-bold border-2 border-ink-black bg-neon-pink text-white flex items-center gap-2 disabled:opacity-40"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                >
                  <Trash2 size={16} />
                  批量删除
                </button>
                <button
                  onClick={() => {
                    setIsSelectMode(false)
                    setSelectedIds(new Set())
                  }}
                  className="px-4 py-2 font-bold border-2 border-ink-black bg-white text-ink-black"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                >
                  取消
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isSelectMode && archives.length > 0 && (
          <div className="flex justify-end">
            <button
              onClick={() => setIsSelectMode(true)}
              className="px-3 py-1.5 text-sm font-bold border-2 border-ink-black bg-white text-ink-black flex items-center gap-2"
              style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
            >
              <CheckSquare size={14} />
              多选模式
            </button>
          </div>
        )}
      </div>

      {filteredArchives.length === 0 ? (
        <motion.div
          className="text-center py-20 bg-white sticker-border"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-6xl mb-4">{emptyState.icon}</div>
          <h3 className="handwritten text-2xl text-ink-black mb-2">{emptyState.title}</h3>
          <p className="text-ink-black/60 mb-6">{emptyState.desc}</p>
          {emptyState.actionOnClick ? (
            <button
              onClick={emptyState.actionOnClick}
              className="sticker-btn bg-neon-orange text-white inline-flex items-center"
            >
              {emptyState.actionText}
            </button>
          ) : emptyState.showBack ? (
            <Link
              to="/scanner"
              className="sticker-btn bg-neon-orange text-white inline-flex items-center"
            >
              {emptyState.actionText}
            </Link>
          ) : null}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArchives.map((archive, index) => (
            <ArchiveCard
              key={archive.id}
              archive={archive}
              index={index}
              isSelected={selectedIds.has(archive.id)}
              isSelectMode={isSelectMode}
              isFavoriteView={viewMode === 'favorite'}
              isInFavorite={isArchiveInFavorite(archive.id)}
              onToggleSelect={() => toggleSelect(archive.id)}
              onDelete={() => handleDeleteArchive(archive.id)}
              onLongPressStart={() => handleLongPressStart(archive.id)}
              onLongPressEnd={handleLongPressEnd}
              onToggleFavorite={(e) => handleToggleArchiveFavorite(archive.id, e)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {showNewFavoriteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowNewFavoriteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border-4 border-ink-black p-6 w-full max-w-sm"
              style={{ boxShadow: '6px 6px 0 #1A1A1A' }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="handwritten text-2xl text-ink-black mb-4">新建收藏夹</h3>
              <input
                type="text"
                placeholder="输入收藏夹名称..."
                value={newFavoriteName}
                onChange={(e) => setNewFavoriteName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateFavorite()}
                autoFocus
                className="w-full px-4 py-3 border-3 border-ink-black font-medium text-ink-black placeholder:text-ink-black/30 mb-4"
                style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowNewFavoriteModal(false)
                    setNewFavoriteName('')
                  }}
                  className="px-5 py-2 font-bold border-2 border-ink-black bg-white text-ink-black"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                >
                  取消
                </button>
                <button
                  onClick={handleCreateFavorite}
                  disabled={!newFavoriteName.trim()}
                  className="px-5 py-2 font-bold border-2 border-ink-black bg-neon-orange text-white disabled:opacity-40"
                  style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                >
                  创建
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddToFavoriteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddToFavoriteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border-4 border-ink-black p-6 w-full max-w-sm"
              style={{ boxShadow: '6px 6px 0 #1A1A1A' }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="handwritten text-2xl text-ink-black mb-4">
                添加到收藏夹
                <span className="text-base font-normal text-ink-black/60 ml-2">
                  已选 {selectedIds.size} 项
                </span>
              </h3>
              {favorites.length === 0 ? (
                <div className="text-center py-6 text-ink-black/50">
                  <div className="text-4xl mb-2">📂</div>
                  <p>还没有收藏夹，先创建一个吧</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
                  {favorites.map((fav) => (
                    <button
                      key={fav.id}
                      onClick={() => handleAddToFavorite(fav.id)}
                      className="w-full px-4 py-3 text-left border-2 border-ink-black bg-white hover:bg-alley-green/10 font-bold flex items-center gap-3 transition-colors"
                    >
                      <Star size={18} className="text-neon-orange" />
                      {fav.name}
                      <span className="text-sm text-ink-black/50 ml-auto">
                        {fav.archiveIds.length} 项
                      </span>
                    </button>
                  ))}
                </div>
              )}
              <button
                onClick={() => {
                  setShowAddToFavoriteModal(false)
                  setShowNewFavoriteModal(true)
                }}
                className="w-full px-5 py-2 font-bold border-2 border-ink-black bg-electric-teal text-white flex items-center justify-center gap-2 mb-3"
                style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
              >
                <FolderPlus size={16} />
                新建收藏夹
              </button>
              <button
                onClick={() => setShowAddToFavoriteModal(false)}
                className="w-full px-5 py-2 font-bold border-2 border-ink-black bg-white text-ink-black"
                style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
              >
                取消
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  )
}

interface ArchiveCardProps {
  archive: StreetArchive
  index: number
  isSelected: boolean
  isSelectMode: boolean
  isFavoriteView: boolean
  isInFavorite: boolean
  onToggleSelect: () => void
  onDelete: () => void
  onLongPressStart: () => void
  onLongPressEnd: () => void
  onToggleFavorite: (e: React.MouseEvent) => void
}

function ArchiveCard({
  archive,
  index,
  isSelected,
  isSelectMode,
  isFavoriteView,
  isInFavorite,
  onToggleSelect,
  onDelete,
  onLongPressStart,
  onLongPressEnd,
  onToggleFavorite,
}: ArchiveCardProps) {
  const handleClick = () => {
    if (isSelectMode) {
      onToggleSelect()
    }
  }

  return (
    <motion.div
      className={`relative bg-white sticker-border overflow-hidden group cursor-pointer ${
        isSelected ? 'ring-4 ring-electric-teal' : ''
      }`}
      style={{ transform: `rotate(${(index % 3 - 1) * 2}deg)` }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, type: 'spring' }}
      whileHover={{
        rotate: 0,
        y: -4,
        boxShadow: '8px 8px 0 #1A1A1A',
      }}
      onClick={handleClick}
      onMouseDown={onLongPressStart}
      onMouseUp={onLongPressEnd}
      onMouseLeave={onLongPressEnd}
      onTouchStart={onLongPressStart}
      onTouchEnd={onLongPressEnd}
    >
      <Tape color="yellow" rotate={-4} width={60} className="top-0 left-4" />

      <div className="relative aspect-square overflow-hidden">
        <img
          src={archive.imageUrl}
          alt={archive.title}
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
        <div className="absolute top-2 right-2 flex gap-2">
          <span
            className={`inline-block px-2 py-1 text-xs font-bold border-2 border-ink-black ${categoryColors[archive.category]}`}
          >
            {archive.category}
          </span>
        </div>

        {isSelectMode && (
          <div className="absolute top-2 left-2">
            <div
              className={`w-7 h-7 border-3 border-ink-black flex items-center justify-center ${
                isSelected ? 'bg-electric-teal' : 'bg-white'
              }`}
            >
              {isSelected && <Check size={16} className="text-white" />}
            </div>
          </div>
        )}

        {!isSelectMode && (
          <>
            {isFavoriteView ? (
              <motion.button
                className="absolute bottom-2 right-2 p-2 bg-neon-orange text-white border-2 border-ink-black opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                onClick={onToggleFavorite}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Star size={16} fill="white" />
              </motion.button>
            ) : (
              <motion.button
                className="absolute bottom-2 right-2 p-2 bg-neon-pink text-white border-2 border-ink-black opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ boxShadow: '2px 2px 0 #1A1A1A' }}
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete()
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Trash2 size={16} />
              </motion.button>
            )}
          </>
        )}
      </div>

      <div className="p-4">
        <h3 className="handwritten text-xl text-ink-black mb-2">{archive.title}</h3>
        <p className="text-sm text-ink-black/70 line-clamp-3 leading-relaxed">
          {archive.story}
        </p>
        <p className="text-xs text-ink-black/40 mt-3">
          {new Date(archive.createdAt).toLocaleDateString('zh-CN')}
        </p>
      </div>
    </motion.div>
  )
}
