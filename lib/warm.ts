/**
 * The first time a browser ever paints certain combinations (a photo with rounded corners, a clipped photo, a
 * fading photo) it has to compile a GPU program for each, and that holds up the frame by 100 to 700 ms. Paint one
 * tiny, invisible sample of each while the page is still, so the cost is not paid in the middle of a scroll.
 * The browser keeps the result, so later visits skip it.
 */
export function warmPaint(src: string) {
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = "position:fixed;left:0;bottom:0;width:60px;height:40px;opacity:.004;pointer-events:none;contain:strict;z-index:9";
  const add = (wrap: string, inner: string) => {
    const layer = document.createElement("div");
    layer.style.cssText = `position:absolute;left:.4px;top:.3px;width:30.5px;height:30.5px;overflow:hidden;will-change:transform;${wrap}`;
    const item = document.createElement(inner.startsWith("background") ? "i" : "img");
    if (item instanceof HTMLImageElement) { item.alt = ""; item.src = src; }
    item.style.cssText = `display:block;width:100%;height:100%;${inner}`;
    layer.append(item);
    box.append(layer);
  };
  for (const fit of ["object-fit:cover;", "object-fit:none;"]) {
    add("", `${fit}transform:scale(1.07)`);
    add("", `${fit}transform:scale(1.07);opacity:.5`);
    add("clip-path:inset(0 round 12px 12px 0 0)", fit);
    add("clip-path:inset(0 round 12px 12px 0 0)", `${fit}transform:scale(1.07)`);
    add("", `${fit}will-change:transform,opacity;opacity:.5;transform:scale(1.07)`);
    add("border-radius:6px", `${fit}opacity:.7`);
    add("border-radius:6px", `${fit}will-change:transform;transform:scale(1.07)`);
    add("clip-path:url(#arch-0)", `${fit}will-change:transform;transform:scale(1.07)`);
    add("clip-path:url(#arch-0)", `${fit}will-change:transform,opacity;opacity:.5;transform:scale(1.07)`);
  }
  add("clip-path:inset(1.5px round 4px)", "background:#0f2a20");
  add("", "background:#c9a24a;border:2px solid transparent;border-radius:4px;box-sizing:border-box");
  add("border-radius:6px", "background:#c9a24a;border-radius:4px;transform:translateX(3.3px)");
  add("transform:scale(1.07)", "background:linear-gradient(to top,#0b0807,transparent 12%)");
  add("", "background:linear-gradient(to left,#0b0807,transparent 14%)");
  document.body.append(box);
  setTimeout(() => box.remove(), 2500);
}
