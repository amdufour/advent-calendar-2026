// For each logical page, give per-lang Google Doc IDs.
// If a lang is missing, we'll fallback to DEFAULT_LANG.

export const PAGE_DOCS = {
  home: {
    en: 'https://docs.google.com/document/d/e/2PACX-1vSlJteDip7jPyq2WHfLcTuJp1jOdLHvbkS87Hp91gm5C3pUDXZy6E5zUuJabTh80UrMfaQKRy3AthUR/pub',
    fr: 'https://docs.google.com/document/d/e/2PACX-1vR6w1UOcJBq8a1AOyf67aP6Nigu3q7Irtwhk6K4KE6fTJC85YIGO9M2Sftw_4K7i9losf0OUYCwX9_N/pub'
  },
  // about: {
  //   en: 'EN_DOC_ID_ABOUT',
  //   fr: 'FR_DOC_ID_ABOUT'
  //   // if you omit 'fr' here, it will fall back to 'en'
  // }
  // add more pages...
};
