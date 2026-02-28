interface EmptyStateProps {
  masterType: 'unmastered' | 'mastered'
}

/**
 * 词汇列表空状态。
 */
export default function EmptyState({ masterType }: EmptyStateProps) {
  return (
    <div className="text-center py-20 text-stone">
      {masterType === 'unmastered' ? (
        <>
          <p className="text-lg">还没有收藏任何单词</p>
          <p className="text-sm mt-2">在阅读文章时，点击词汇旁的 "+" 按钮即可收藏</p>
        </>
      ) : (
        <>
          <p className="text-lg">还没有已掌握的单词</p>
          <p className="text-sm mt-2">将学习中的单词标记为已掌握后会显示在这里</p>
        </>
      )}
    </div>
  )
}
