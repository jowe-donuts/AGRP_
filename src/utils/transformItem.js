import { CATEGORY_DISPLAY } from '../constants/categories';

export function transformItem(item) {
  return {
    id: item.id,
    type:
      item.status === 'lost'
        ? 'LOST'
        : item.status === 'found'
        ? 'FOUND'
        : item.status?.toUpperCase() || 'LOST',
    title: item.title,
    category: CATEGORY_DISPLAY[item.category] || 'Other',
    location: item.location || '',
    date: item.date_reported
      ? new Date(item.date_reported).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      : 'Recently',
    image: item.image_urls?.[0] || null,
    description: item.description || '',
    owner_id: item.owner_id,
    authorName: item.author_name || null,
    boostCount: item.boost_count ?? 0,
    boosted: Boolean(item.boosted_by_me),
    matchScore:
      item.match_scores?.[0]?.score != null
        ? Number(item.match_scores[0].score).toFixed(0)
        : null,
    matches: item.match_scores || null,
  };
}
