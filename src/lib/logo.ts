/**
 * نشان آزادی، بازکشیده از «عکسها/IMG_20261017_110942_450.jpg» (مختصات همان تصویر است).
 * فایل برداری اصلی که برسد فقط همین‌جا عوض می‌شود.
 */
export const BRAND_ORANGE = '#FF8F02';

export const LOGO = {
  disc: { x: 524, y: 451, r: 270 },
  swoosh:
    'M90 413C92 398 135 391 180 392C270 394 350 422 425 453C465 474 492 501 524 502C548 502 553 484 544 462C530 430 480 392 432 366C405 351 378 343 377 331C377 320 405 322 432 330C462 339 492 354 517 369C505 335 494 300 499 276C505 253 522 243 546 243C590 245 634 284 651 316C651 322 645 322 637 319C605 302 585 283 560 280C540 279 534 289 536 303C541 336 566 362 592 402C625 455 653 515 654 565C654 610 634 640 596 640C562 638 545 621 520 595C490 561 462 530 420 505C360 473 300 449 240 438C190 430 130 433 105 428C95 425 89 420 90 413Z',
  wheels: [
    { x: 211, y: 522, hx: 198, hy: 517 },
    { x: 372, y: 582, hx: 358, hy: 577 },
  ],
  wheelR: 51,
  hubR: 19,
  /** [متن، اندازه‌ی قلم، خط زمینه، پهنا] */
  words: [['AZADI', 84, 402, 238], ['supermarket', 53, 460, 310]] as [string, number, number, number][],
  wordX: 650,
  mark: { x: 80, y: 171, w: 724, h: 560 },
  full: { x: 80, y: 171, w: 900, h: 560 },
};

/** نشان بدون نوشته روی بوم؛ x و y گوشه‌ی بالا-چپ و h ارتفاع است */
export function drawMark(g: CanvasRenderingContext2D, x: number, y: number, h: number, keyline = false) {
  const { disc, swoosh, wheels, wheelR, hubR, mark } = LOGO;
  const k = h / mark.h;
  const circle = (cx: number, cy: number, r: number) => { g.beginPath(); g.arc(cx, cy, r, 0, 7); };
  const path = new Path2D(swoosh);
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.translate(-mark.x, -mark.y);
  if (keyline) {
    g.strokeStyle = '#fff';
    g.lineWidth = 26;
    circle(disc.x, disc.y, disc.r); g.stroke();
    g.stroke(path);
    for (const w of wheels) { circle(w.x, w.y, wheelR); g.stroke(); }
  }
  g.fillStyle = BRAND_ORANGE;
  circle(disc.x, disc.y, disc.r); g.fill();
  g.fillStyle = '#000';
  g.fill(path);
  for (const w of wheels) {
    g.fillStyle = '#000'; circle(w.x, w.y, wheelR); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 8; circle(w.hx, w.hy, hubR); g.stroke();
  }
  g.restore();
}
export const markWidth = (h: number) => (h * LOGO.mark.w) / LOGO.mark.h;
