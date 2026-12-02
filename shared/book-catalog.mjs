export const currentBook = Object.freeze({
  id: 'ebook-mewithai-editorial',
  title: 'MewithAI',
  subtitle: 'ฉันและ (สิ่งที่อาจจะเป็น) ตัวฉันอีกคนนึง',
  author: 'E-KA San',
  price: 199,
  listPrice: 219,
  currency: 'THB',
  format: 'E-book / PDF',
  language: 'th',
  pages: 203,
  cover: '/book/mewithai-editorial/cover.webp',
  coverSmall: '/book/mewithai-editorial/cover-small.webp',
  previewUrl: '/book/preview',
  samplePages: [1,7,8,9,10,11,12,13,14,15,16].map((sourcePage,index) => ({
    sourcePage,
    src: `/book/mewithai-editorial/sample-${String(index+1).padStart(2,'0')}.webp`,
    section: index === 0 ? 'cover' : index < 3 ? 'contents' : index === 3 ? 'preface' : 'chapter1',
  })),
})

export function currentEbookProduct() {
  return { id: currentBook.id, title: `${currentBook.title} — E-book / PDF`, price: currentBook.price, listPrice: currentBook.listPrice, currency: currentBook.currency, active: true, availability: 'digital', stockMode: 'unlimited', stock: null }
}
