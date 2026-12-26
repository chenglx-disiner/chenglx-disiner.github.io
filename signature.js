const cursorShapes = {
    square: "M40 19.5V9L38.5 7.5H9.5L8 9V39L9.5 40.5H38.5L40 39Z",
    diamond: "M31 11L24.8 4.8H23.2L4.8 23.2V24.8L23.2 43.2H24.8L43.2 24.8V23.2Z",
    circle: "M30.5 6.15A19 19 0 0 0 17.5 41.85A19 19 0 0 0 30.5 6.15Z",
    triangle: "M34 39H42.6L43.4 37.5L25 5.5H23L4.6 37.5L5.4 39Z",
};
const interactionShapes = { link: "diamond", artwork: "circle", press: "triangle" };
function chooseCursorShape() {
    const shapes = Object.keys(cursorShapes);
    let previous = null;
    try {
        previous = sessionStorage.getItem("fangshisi-pointer-shape");
    }
    catch { }
    const choices = shapes.filter(shape => shape !== previous);
    const next = choices[Math.floor(Math.random() * choices.length)];
    try {
        sessionStorage.setItem("fangshisi-pointer-shape", next);
    }
    catch { }
    return next;
}
const artworkTargets = ".frames, .open, .mobilePic, .sample, .zoom img";
const actionTargets = "a[href], button:not(:disabled), summary, [role='button']:not([aria-disabled='true'])";
const nativeTargets = "input, textarea, select, [contenteditable]:not([contenteditable='false']), iframe, video, audio";
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
function enableCursor() {
    const layer = document.createElement('div');
    layer.className = "portfolio-pointer";
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="portfolio-pointer-outline"><svg viewBox="0 0 48 48" fill="none" focusable="false">' +
        Object.entries(cursorShapes).map(([shape, path]) => '<g data-cursor-shape="' + shape + '"><path d="' + path + '" pathLength="100" stroke="#000" stroke-width="5"/><path d="' + path + '" pathLength="100" stroke="currentColor" stroke-width="2.55"/></g>').join('') + '</svg></div><div class="portfolio-pointer-accent"><span></span></div>';
    document.body.append(layer);
    const frame = layer.firstElementChild, dot = layer.lastElementChild;
    const idleShape = layer.dataset.idleShape ??= chooseCursorShape();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const root = document.documentElement;
    let point;
    let x = 0;
    let y = 0;
    let active = false;
    let pressed = false;
    let raf = 0;
    let previousTime = 0;
    const pageSurface = { layer, frame, dot };
    let surface = pageSurface;
    let dialog = null;
    const enabled = () => pointer.matches && !motion.matches && root.dataset.motion !== "off" && !document.hidden;
    const setSurface = (nextDialog) => {
        if (dialog === nextDialog && surface.layer.isConnected)
            return;
        delete surface.layer.dataset.visible;
        if (dialog) {
            delete dialog.dataset.portfolioPointerHost;
            surface.layer.remove();
        }
        surface = pageSurface;
        dialog = null;
        if (!nextDialog)
            return;
        // A modal sits above the page's cursor layer, so mirror it inside the dialog.
        const mirror = layer.cloneNode(true);
        const mirrorFrame = mirror.querySelector(".portfolio-pointer-outline");
        const mirrorDot = mirror.querySelector(".portfolio-pointer-accent");
        if (!mirrorFrame || !mirrorDot)
            return;
        nextDialog.append(mirror);
        nextDialog.dataset.portfolioPointerHost = "true";
        dialog = nextDialog;
        surface = { layer: mirror, frame: mirrorFrame, dot: mirrorDot };
    };
    const conceal = () => {
        active = false;
        previousTime = 0;
        delete root.dataset.portfolioPointer;
        delete surface.layer.dataset.visible;
    };
    const hide = () => {
        conceal();
        setSurface(null);
        pressed = false;
        point = undefined;
        cancelAnimationFrame(raf);
        raf = 0;
    };
    const draw = (time) => {
        raf = 0;
        if (!point || !enabled()) {
            hide();
            return;
        }
        const { x: px, y: py } = point;
        const hit = document.elementFromPoint(px, py);
        if (!hit || hit.closest(nativeTargets)) {
            conceal();
            return;
        }
        setSurface(hit.closest("dialog[open]"));
        const action = hit.closest(actionTargets);
        const artwork = hit.closest(artworkTargets);
        const target = artwork ?? action;
        const mode = pressed ? "press" : artwork ? "artwork" : action ? "link" : "rest";
        const shape = mode === "rest" ? idleShape : interactionShapes[mode];
        if (surface.layer.dataset.mode !== mode)
            surface.layer.dataset.mode = mode;
        if (surface.layer.dataset.shape !== shape)
            surface.layer.dataset.shape = shape;
        let desiredX = px;
        let desiredY = py;
        if (target) {
            const box = target.getBoundingClientRect();
            const pull = artwork ? 0.07 : 0.24;
            desiredX += clamp((box.left + box.width / 2 - px) * pull, 6);
            desiredY += clamp((box.top + box.height / 2 - py) * pull, 6);
        }
        if (!active) {
            x = px;
            y = py;
            active = true;
        }
        const blend = 1 - Math.exp(-Math.min(36, previousTime ? time - previousTime : 16) / (target ? 36 : 58));
        x += (desiredX - x) * blend;
        y += (desiredY - y) * blend;
        const lag = Math.hypot(x - px, y - py);
        if (lag > 12) {
            x = px + (x - px) * (12 / lag);
            y = py + (y - py) * (12 / lag);
        }
        const settling = Math.abs(x - desiredX) > .15 || Math.abs(y - desiredY) > .15;
        if (!settling) {
            x = desiredX;
            y = desiredY;
        }
        surface.frame.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        surface.frame.style.setProperty("--pointer-tilt-x", `${clamp((y - desiredY) * .9, 13)}deg`);
        surface.frame.style.setProperty("--pointer-tilt-y", `${clamp((desiredX - x) * .9, 13)}deg`);
        surface.dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;
        if (!surface.layer.dataset.visible)
            surface.layer.dataset.visible = "true";
        if (!root.dataset.portfolioPointer)
            root.dataset.portfolioPointer = "active";
        if (settling) {
            previousTime = time;
            raf = requestAnimationFrame(draw);
        }
        else {
            previousTime = 0;
        }
    };
    const schedule = () => {
        if (point && !raf)
            raf = requestAnimationFrame(draw);
    };
    const move = (event) => {
        if (event.pointerType !== "mouse" || !enabled()) {
            hide();
            return;
        }
        point = { x: event.clientX, y: event.clientY };
        if (event.buttons === 0)
            pressed = false;
        schedule();
    };
    const down = (event) => {
        if (event.pointerType !== "mouse") {
            hide();
            return;
        }
        if (event.button !== 0 || !enabled())
            return;
        point = { x: event.clientX, y: event.clientY };
        pressed = true;
        schedule();
    };
    const up = () => { pressed = false; schedule(); };
    const leave = (event) => { if (!event.relatedTarget)
        hide(); };
    const appearance = new MutationObserver(() => { if (!enabled())
        hide();
    else
        schedule(); });
    appearance.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    const modalChanges = new MutationObserver(schedule);
    modalChanges.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", hide);
    window.addEventListener("pointerout", leave);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("visibilitychange", hide);
    motion.addEventListener("change", hide);
    pointer.addEventListener("change", hide);
}
enableCursor();
function symbol(shape) {
    return '<svg class="deco-symbol" viewBox="0 0 48 48" data-shape="' + shape + '" fill="none" aria-hidden="true" focusable="false"><path d="' + cursorShapes[shape] + '" pathLength="100" stroke="currentColor" stroke-width="2.6" stroke-dasharray="89 11" stroke-dashoffset="-5.5"/><circle cx="24" cy="24" r="3" fill="currentColor"/></svg>';
}
function categoryShape(category) {
    return ({ '品牌': 'square', '海报': 'diamond', '字体': 'circle', '字形': 'circle', '实验': 'triangle' })[category] || 'triangle';
}
