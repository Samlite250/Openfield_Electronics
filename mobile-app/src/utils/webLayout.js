// Shared dimensions for the storefront on web. Native layouts keep their own sizing.
export function getWebLayout(width) {
  const gutter = Math.min(64, Math.max(16, Math.round(width * 0.025)));
  const contentWidth = Math.max(0, width - gutter * 2);
  const productColumns = Math.max(2, Math.min(8, Math.floor((contentWidth + 16) / 240)));
  return { gutter, contentWidth, productColumns };
}

export function webColumnWidth(columns, gap = 16) {
  return `calc(${100 / columns}% - ${gap * (columns - 1) / columns}px)`;
}
