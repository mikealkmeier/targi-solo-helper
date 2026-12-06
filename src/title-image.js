// Titelbild (#52): the box cover covers the whole app for a moment when the page opens.

/** How long the Titelbild stays without a tap. */
const SHOW_MS = 2000;

/**
 * Hides the Titelbild after SHOW_MS or on a tap, whichever comes first. The timer is
 * handed in, so tests run it by hand.
 * Hidden only on click, never on touch-down: otherwise the click of the same tap would
 * land on what lies beneath, e.g. „Runde 1 starten“.
 */
export function showTitleImage(element, timer = setTimeout) {
  const hide = () => {
    element.hidden = true;
  };
  element.addEventListener('click', hide, { once: true });
  timer(hide, SHOW_MS);
}
