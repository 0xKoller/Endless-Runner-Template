function getSearchParams() {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search)
}

const params = getSearchParams()
const quality = params?.get('quality')

export const QUALITY = {
  contactShadows: quality !== 'low' && params?.get('contactShadows') !== '0',
  perfOverlay: params?.get('perf') === '1',
} as const
