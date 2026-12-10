import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const row = block.firstElementChild;
  if (!row) return;

  const [imageCol, contentCol] = [...row.children];

  if (imageCol) {
    imageCol.classList.add('banner-media');
    imageCol.querySelectorAll('picture > img').forEach((img) => {
      img.closest('picture').replaceWith(
        createOptimizedPicture(img.src, img.alt || '', false, [{ width: '1200' }]),
      );
    });
  }

  if (contentCol) {
    contentCol.classList.add('banner-content');

    const ctaLink = contentCol.querySelector('a');
    if (ctaLink) {
      ctaLink.classList.add('button', 'banner-cta');
      const wrapper = ctaLink.closest('p');
      if (wrapper && wrapper.textContent.trim() === ctaLink.textContent.trim()) {
        wrapper.classList.add('button-container');
      }
    }
  }
}
