/*
 * Arthsetu calculator for other websites. Paste this where it should appear:
 *   <script src="https://YOUR-ARTHSETU-SITE/widget.js" async></script>
 * It adds one iframe in that place, so it can't change or read anything on the host page.
 */
(function () {
  var script = document.currentScript;
  if (!script || !script.parentNode) return;
  var site = new URL(script.src).origin;

  var frame = document.createElement("iframe");
  frame.src = site + "/embed";
  frame.title = "AI cost calculator by Arthsetu";
  frame.loading = "lazy";
  frame.style.cssText = "display:block;width:100%;max-width:640px;height:560px;margin:0 auto;border:0;border-radius:24px;color-scheme:light";
  script.parentNode.insertBefore(frame, script);

  // The calculator says how tall it is, so it never needs its own scroll bar.
  window.addEventListener("message", function (event) {
    if (event.origin !== site || event.source !== frame.contentWindow) return;
    var height = Number(event.data && event.data.arthsetuHeight);
    if (height > 0 && height < 2000) frame.style.height = Math.ceil(height) + "px";
  });
})();
