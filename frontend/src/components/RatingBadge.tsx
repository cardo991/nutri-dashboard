const ratingMap: Record<string, string> = {
  'Excelente': 'badge-excellent',
  'Muy bueno': 'badge-excellent',
  'Bueno': 'badge-good',
  'Aceptable': 'badge-acceptable',
  'Bajo': 'badge-acceptable',
  'Elevado': 'badge-poor',
  'Muy elevado': 'badge-poor',
  'Muy bajo': 'badge-poor',
}

export default function RatingBadge({ rating }: { rating: string }) {
  const cls = ratingMap[rating] || 'badge-acceptable'
  return <span className={cls}>{rating}</span>
}
