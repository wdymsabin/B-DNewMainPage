window.onload = function () {
    const canvas = document.getElementById("canvas");
    const context = canvas.getContext("2d");

    // ---- animated mesh gradient background + film grain ----
    const bgCanvas = document.getElementById("bg-canvas");
    const bgCtx = bgCanvas.getContext("2d");
    let grainPattern = null;

    const bgBlobs = [
        { rgb: [208, 219, 255], ax: 0.14, ay: 0.12, r: 0.62, drift: 0.55, phase: 0.0 },
        { rgb: [189, 235, 241], ax: 0.1, ay: 0.86, r: 0.56, drift: 0.48, phase: 1.6 },
        { rgb: [247, 210, 210], ax: 0.34, ay: 0.56, r: 0.5, drift: 0.6, phase: 2.4 },
        { rgb: [255, 192, 236], ax: 0.9, ay: 0.1, r: 0.58, drift: 0.52, phase: 0.9 }
    ];

    function buildGrainPattern() {
        const size = 220;
        const grain = document.createElement("canvas");
        grain.width = size;
        grain.height = size;
        const gctx = grain.getContext("2d");
        const imageData = gctx.createImageData(size, size);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            const value = (Math.random() * 255) | 0;
            data[i] = value;
            data[i + 1] = value;
            data[i + 2] = value;
            data[i + 3] = 34;
        }

        gctx.putImageData(imageData, 0, 0);
        grainPattern = bgCtx.createPattern(grain, "repeat");
    }

    function resizeBackground() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
        buildGrainPattern();
    }

    function drawBackgroundBlob(blob, timeSec) {
        const w = bgCanvas.width;
        const h = bgCanvas.height;
        const cx = (blob.ax + Math.sin(timeSec * blob.drift + blob.phase) * 0.1) * w;
        const cy = (blob.ay + Math.cos(timeSec * blob.drift * 0.9 + blob.phase) * 0.09) * h;
        const radius = blob.r * Math.max(w, h) * (1 + Math.sin(timeSec * 0.35 + blob.phase) * 0.1);
        const [r, g, b] = blob.rgb;

        const grad = bgCtx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.92)`);
        grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 0.5)`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        bgCtx.fillStyle = grad;
        bgCtx.fillRect(0, 0, w, h);
    }

    function animateBackground(t) {
        const w = bgCanvas.width;
        const h = bgCanvas.height;
        const timeSec = t * 0.001;

        bgCtx.fillStyle = "rgb(246, 245, 242)";
        bgCtx.fillRect(0, 0, w, h);

        bgBlobs.forEach((blob) => drawBackgroundBlob(blob, timeSec));

        if (grainPattern) {
            bgCtx.save();
            bgCtx.globalAlpha = 0.2;
            bgCtx.fillStyle = grainPattern;
            bgCtx.fillRect(0, 0, w, h);
            bgCtx.restore();
        }

        requestAnimationFrame(animateBackground);
    }

    resizeBackground();
    requestAnimationFrame(animateBackground);

    // ---- simple HTML popup (structural only) ----
    const popup = document.createElement("div");
    popup.id = "hover-popup";
    popup.style.position = "fixed";
    popup.style.display = "none";
    popup.style.zIndex = "999";
    popup.style.pointerEvents = "none";
    popup.style.backgroundColor = "#000000";
    popup.style.color = "#ffffff";
    popup.style.fontFamily = "sans-serif, 'Segoe UI', Arial, Helvetica, sans-serif";
    popup.style.padding = "8px 14px";
    popup.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
    popup.style.fontSize = "0.85rem";
    popup.style.lineHeight = "1.4";
    popup.style.maxWidth = "260px";
    popup.style.wordBreak = "break-word";
    popup.style.whiteSpace = "normal";
    // text-align is set dynamically in showPopup()
    document.body.appendChild(popup);

    // ---- header + right expanding menu ----
    const headerStyles = document.createElement("style");
    headerStyles.textContent = `
        .site-logo {
            position: fixed;
            top: 22px;
            left: 24px;
            width: 96px;
            height: auto;
            z-index: 1200;
        }

        .menu-toggle {
            position: fixed;
            top: 20px;
            right: 24px;
            z-index: 1201;
            background: transparent;
            border: none;
            padding: 0;
            margin: 0;
            cursor: pointer;
        }

        .menu-toggle img {
            width: 44px;
            height: 44px;
            display: block;
            transition: width 140ms ease, height 140ms ease;
        }

        .menu-toggle.is-open img {
            width: 50px;
            height: 50px;
        }

        .side-menu {
            position: fixed;
            top: 0;
            right: 0;
            width: 20vw;
            min-width: 220px;
            max-width: 420px;
            height: 100vh;
            background: #000000;
            color: #ffffff;
            z-index: 1190;
            transform: translateX(100%);
            transition: transform 170ms linear;
            pointer-events: none;
            box-sizing: border-box;
            padding: 118px 22px 28px;
            display: flex;
            flex-direction: column;
            font-family: sans-serif, "Segoe UI", Arial, Helvetica, sans-serif;
        }

        .side-menu.is-open {
            transform: translateX(0);
            pointer-events: auto;
        }

        .side-menu-links {
            display: flex;
            flex-direction: column;
            gap: 30px;
            font-size: 1.5rem;
            line-height: 1.3;
        }

        .side-menu-link {
            color: #ffffff;
            text-decoration: none;
        }

        .side-menu-socials {
            margin-top: auto;
            display: flex;
            align-items: center;
            gap: 25px;
        }

        .side-menu-socials img {
            width: 30px;
            height: 30px;
            object-fit: contain;
            display: block;
        }
    `;
    document.head.appendChild(headerStyles);

    const siteLogo = document.createElement("img");
    siteLogo.className = "site-logo";
    siteLogo.src = "logo.svg";
    siteLogo.alt = "ESC logo";
    document.body.appendChild(siteLogo);

    const menuToggle = document.createElement("button");
    menuToggle.className = "menu-toggle";
    menuToggle.setAttribute("type", "button");
    menuToggle.setAttribute("aria-label", "Toggle menu");
    menuToggle.setAttribute("aria-expanded", "false");
    const menuToggleIcon = document.createElement("img");
    menuToggleIcon.src = "meny.svg";
    menuToggleIcon.alt = "Menu";
    menuToggle.appendChild(menuToggleIcon);
    document.body.appendChild(menuToggle);

    const sideMenu = document.createElement("aside");
    sideMenu.className = "side-menu";
    sideMenu.innerHTML = `
        <div class="side-menu-links">
            <a href="#" class="side-menu-link">ГАЛЕРЕЯ</a>
            <a href="#" class="side-menu-link">СТУДЕНТЫ</a>
            <a href="#" class="side-menu-link">ВЫПУСКНИКИ</a>
            <a href="#" class="side-menu-link">ПРЕПОДАВАТЕЛИ</a>
            <a href="#" class="side-menu-link">О ПРОЕКТЕ</a>
        </div>
        <div class="side-menu-socials">
            <a href="#" aria-label="Telegram"><img src="tg.svg" alt="Telegram"></a>
            <a href="#" aria-label="VK"><img src="vk.svg" alt="VK"></a>
        </div>
    `;
    document.body.appendChild(sideMenu);

    let isMenuOpen = false;
    function setMenuState(open) {
        isMenuOpen = open;
        sideMenu.classList.toggle("is-open", open);
        menuToggle.classList.toggle("is-open", open);
        siteLogo.src = open ? "logo-actibe.svg" : "logo.svg";
        menuToggleIcon.src = open ? "meny-active.svg" : "meny.svg";
        menuToggle.setAttribute("aria-expanded", String(open));
    }

    menuToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        setMenuState(!isMenuOpen);
    });

    sideMenu.addEventListener("click", (e) => {
        e.stopPropagation();
    });

    document.addEventListener("click", () => {
        if (isMenuOpen) setMenuState(false);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isMenuOpen) setMenuState(false);
    });

    // ---- stamp images ----
    const stampImg = new Image();
    stampImg.src = "flower.svg";
    
    const stampImg2 = new Image();
    stampImg2.src = "star.svg";
    
    const stampImg3 = new Image();
    stampImg3.src = "elipse.png";

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        resizeBackground();
    }
    window.addEventListener("resize", resize);
    resize();

    const imageData = [
        { src: "1-1.png", header: "МАРТИН АСАРЕ", text: "Таланты редко появляются из ниоткуда. История нашего героя" },
        { src: "1-2.png", header: "МАРТИН АСАРЕ", text: "Таланты редко появляются из ниоткуда. История нашего героя" },
        { src: "1-3.png", header: "МАРТИН АСАРЕ", text: "Таланты редко появляются из ниоткуда. История нашего героя" },
        { src: "1-4.png", header: "АНАСТАСИЯ ГОСТЕНИНА", text: "Путь профессионального дизайнера может быть разнообразным и непредсказуемым, и не всегда очевидно, как применить свои навыки в реальной жизни." },
        { src: "1-5.png", header: "СОФЬЯ ТРОФИМОВА", text: "Путь к вершине редко бывает легким. Он полон испытаний, неожиданных препятствий и моментов, когда кажется, что всё потеряно. именно эти моменты определяют, кто готов бороться до конца. " },
        { src: "1-6.png", header: "ЛЕРА АНДРИЯНОВА", text: "Фотография — это не просто способ запечатлеть мгновение; это ключ, который открывает двери к новым чувствам и творческим идеям." },
        { src: "1-7.png", header: "МАРТИН АСАРЕ", text: "Таланты редко появляются из ниоткуда. История нашего героя" },
        { src: "1-8.png", header: "ИРИНА АСЫКИНА", text: "Таланты редко появляются из ниоткуда. История нашего героя" },
        { src: "1-10.png", header: "ЕГОР КОСТЕНКО", text: "Бывают люди, чья траектория напоминает не прямую линию, а маршрут с развилками, остановками и поворотами. Егор Костенко один из таких. " },
        { src: "1-9.png", header: "АМЕЛИ ХАРРИСОН", text: "Я — фотограф, который стремится запечатлеть человека таким, какой он есть, и в этом поиске искренности я нахожу свою силу." }
    ];

    let mouseX = 0, mouseY = 0;
    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    const boxes = [];

    // TWEAK: focal-length equivalent — higher = more zoomed in / faster apparent growth
    const angle = 76;

    // TWEAK: minimum spawn distance from centre on X and Y axes (px in 3D space)
    // Raise to keep images further from the centre corridor
    const MIN_XY = 170;

    function safeRandom() {
        // TWEAK: `range` controls the max spread of images across the field
        // Wider range = images spawn further from centre
        const range = 900;
        const half = (Math.random() - 0.5) * (range - MIN_XY) + (range + MIN_XY) / 2;
        return Math.random() < 0.5 ? -half : half;
    }

    // Stamp configuration - which stamp image and animation for each card index
    const STAMP_CONFIG = {
        6: { stampImg: stampImg },
        7: { stampImg: stampImg2 },
        8: { stampImg: stampImg3 }
    };

    class Box {
        constructor(initialZ, data, index) {
            this.img = new Image();
            this.img.src = data.src;
            this.header = data.header;
            this.text = data.text;
            // TWEAK: base pixel width of each image at z = angle (i.e. scale = 1)
            // Larger = bigger cards overall
            this.baseWidth = 178;
            this.isHovered = false;
            this.pos = { x: 0, y: 0, w: 0, h: 0 };
            // Stamp configuration for this card
            this.stampConfig = STAMP_CONFIG[index] || null;
            this.stampRotation = 0;
            this.lastStampTime = null;
            this.init(initialZ);
        }

        init(zValue) {
            this.x = safeRandom();
            this.y = safeRandom();
            this.z = zValue;
        }

        update() {
            // Realistic hover: faster in the distance, then easing/slowing near the viewer.
            const depth01 = Math.max(0, Math.min(1, this.z / 420));
            const speed = 0.12 + 0.28 * depth01;
            this.z -= speed;

            // Respawn deeper so cards have time to fade-in instead of popping in.
            if (this.z <= 1) this.init(460);
        }

        render(t) {
            if (this.z <= 5 || !this.img.complete) return;

            const scale = angle / this.z;
            const vWidth = this.baseWidth * scale;
            const aspectRatio = this.img.naturalWidth / this.img.naturalHeight || 1;
            const vHeight = vWidth / aspectRatio;
            const vX = this.x * scale + canvas.width / 2;
            const vY = this.y * scale + canvas.height / 2;

            this.pos = {
                x: vX - vWidth / 2,
                y: vY - vHeight / 2,
                w: vWidth,
                h: vHeight
            };

            // Sooner fade-in: visible quickly, still with smooth depth-based appearance.
            let alpha = 1;
            if (this.z > 250) alpha = (430 - this.z) / 180;
            if (this.z < 50)  alpha = (this.z - 5) / 45;
            context.globalAlpha = Math.max(0, Math.min(1, alpha));

            context.drawImage(this.img, this.pos.x, this.pos.y, this.pos.w, this.pos.h);

            // alpha > 0.1 prevents invisible/fading-in images from registering hover
            this.isHovered = alpha > 0.1 &&
                mouseX > this.pos.x &&
                mouseX < this.pos.x + this.pos.w &&
                mouseY > this.pos.y &&
                mouseY < this.pos.y + this.pos.h;

            if (this.isHovered) {
                context.save();
                // "screen" blend: blacks become the fill colour, whites stay white —
                // makes the tint vivid on B&W images instead of just darkening them
                context.globalCompositeOperation = "screen";
                // TWEAK: hover tint colour
                context.fillStyle = "#FF1468";
                // TWEAK: hover tint strength (0 = invisible, 1 = full screen blend)
                context.globalAlpha = 1.0;
                context.fillRect(this.pos.x, this.pos.y, this.pos.w, this.pos.h);
                context.restore();
            }

            // Draw stamp overlay if this card has one configured
            if (this.stampConfig) {
                this.renderStamp(t, alpha);
            }

            context.globalAlpha = 1.0;
        }

        renderStamp(t, alpha) {
            const currentStamp = this.stampConfig.stampImg;
            
            // Check if the stamp image is loaded
            if (currentStamp.naturalWidth <= 0) return;

            // TWEAK: stamp width as a fraction of card width
            const logoW = this.pos.w * 0.6;
            const logoH = logoW * (currentStamp.naturalHeight / currentStamp.naturalWidth);

            // Anchor just outside upper-right card corner (not on top of the image).
            const anchorX = this.pos.x + this.pos.w - logoW * 0.35;
            const anchorY = this.pos.y - logoH * 0.35;

            // Centre of the stamp (used as the pivot for rotation)
            const cx = anchorX + logoW / 2;
            const cy = anchorY + logoH / 2;

            context.save();
            context.globalAlpha = alpha; // match card fade

            // Always rotate; pause rotation while the card is hovered.
            const rotSpeed = 0.0008;
            if (this.lastStampTime === null) this.lastStampTime = t;
            const delta = t - this.lastStampTime;
            this.lastStampTime = t;
            if (!this.isHovered) this.stampRotation += delta * rotSpeed;
            context.translate(cx, cy);
            context.rotate(this.stampRotation);
            context.drawImage(currentStamp, -logoW / 2, -logoH / 2, logoW, logoH);

            context.restore();
        }

        showPopup() {
            popup.innerHTML = `<strong>${this.header}</strong><br>${this.text}`;

            // Show first so the browser computes real dimensions before we read them
            popup.style.display = "block";

            const imgLeft   = this.pos.x;
            const imgRight  = this.pos.x + this.pos.w;
            const imgBottom = this.pos.y + this.pos.h;

            // TWEAK: fixed pixel gap between the image edge and the popup
            const gap = 10;

            const imgCenterX = (imgLeft + imgRight) / 2;
            const isImageOnRight = imgCenterX > window.innerWidth / 2;

            // Read dimensions after display:block — always consistent now
            const popupWidth  = popup.offsetWidth;
            const popupHeight = popup.offsetHeight;

            // top is always image-bottom + gap, so the gap never varies
            let top = imgBottom + gap;
            let left;

            if (isImageOnRight) {
                left = imgLeft;
                popup.style.textAlign = "left";
            } else {
                left = imgRight - popupWidth;
                popup.style.textAlign = "right";
            }

            // Viewport clamping — keeps popup fully on screen without shifting the gap
            const winWidth  = window.innerWidth;
            const winHeight = window.innerHeight;

            if (left < 4) left = 4;
            if (left + popupWidth > winWidth) left = winWidth - popupWidth - 4;

            if (top + popupHeight > winHeight) {
                // Try above the image instead; same gap distance
                const aboveTop = this.pos.y - popupHeight - gap;
                top = aboveTop >= 0 ? aboveTop : 5;
            }
            if (top < 0) top = 5;

            popup.style.left = left + "px";
            popup.style.top  = top  + "px";
        }
    }

    // ---- full-screen modal (opens on click for images 7, 8, 9) ----
        // ---- full-screen modal (opens on click for images 7, 8, 9) ----
    const modal = document.createElement("div");
    modal.id = "card-modal";
    modal.className = "modal";

    // Add the CSS styles
    const modalStyles = document.createElement("style");
    modalStyles.textContent = `
        .modal {
            display: none;
            position: fixed;
            inset: 0;
            z-index: 1000;
            background-color: rgba(0, 0, 0, 0.55);
            align-items: center;
            justify-content: center;
            font-family: sans-serif;
        }

        .modal-inner {
            display: flex;
            width: 76.5vw;
            height: 72vh;
            background: #000;
            color: #fff;
            overflow: hidden;
        }

        .modal-left {
            flex: 0 0 60%;
            display: flex;
            flex-direction: column;
            padding: 20px 25px;
            box-sizing: border-box;
        }

        .modal-close {
            background: none;
            border: none;
            color: #fff;
            font-size: 3rem;
            cursor: pointer;
            align-self: flex-start;
            padding: 0;
            margin-bottom: 32px;
            line-height: 1;
        }

        .modal-subtitle {
            margin: 0 0 8px;
            font-size: 1.25rem;
            font-weight: 400;
        }

        .modal-title {
            margin: 0 -2px 24px;
            font-size: 4rem;
            font-weight: 700;
            line-height: 1.1;
        }

        .modal-text {
            margin: 0;
            font-size: 1.05rem;
            font-weight: 400;
            line-height: 1.6;
            opacity: 0.85;
            max-width: 480px;
        }

        .modal-spacer {
            flex: 1;
        }

        .modal-footer {
            display: flex;
            justify-content: space-between;
            gap: 24px;
        }

        .modal-cta {
            display: inline-block;
            padding: 12px 18px;
            background: #FF1468;
            color: #ffffff;
            text-decoration: none;
            font-size: 1.15rem;
            font-weight: 600;
            white-space: nowrap;
        }

        .modal-logos {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .modal-logo {
            height: 42px;
            width: auto;
        }

        .modal-right {
            flex: 0 0 40%;
            overflow: hidden;
        }

        .modal-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }
    `;
    document.head.appendChild(modalStyles);

    modal.innerHTML = `
        <div id="modal-inner" class="modal-inner">
            <!-- LEFT 60% -->
            <div id="modal-left" class="modal-left">
                <button id="modal-close" class="modal-close">✕</button>

                <h2 class="modal-subtitle">СТУДЕНТЫ</h2>
                <h1 id="modal-title" class="modal-title">МАРТИН АСАРЕ</h1>
                <p id="modal-text" class="modal-text">
                    Таланты редко появляются из ниоткуда. История нашего героя — как раз тот случай, когда творчество возникает спонтанно, а перерастает в настоящее музыкальное высказывание.
                </p>

                <div class="modal-spacer"></div>

                <!-- FOOTER: button + 3 logos -->
                <div class="modal-footer">
                    <a id="modal-cta" class="modal-cta" href="#">ПОДРОБНЕЕ</a>

                    <div class="modal-logos">
                        <img src="spotify.svg" class="modal-logo" alt="Spotify">
                        <img src="tg.svg" class="modal-logo" alt="Max">
                        <img src="vk.svg" class="modal-logo" alt="VK">
                    </div>
                </div>
            </div>

            <!-- RIGHT 40% -->
            <div id="modal-right" class="modal-right">
                <img id="modal-img" class="modal-image" src="" alt="Modal image">
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const modalImg = modal.querySelector("#modal-img");
    const modalTitle = modal.querySelector("#modal-title");
    const modalText = modal.querySelector("#modal-text");
    const modalClose = modal.querySelector("#modal-close");

    function openModal(src) {
        // Extract just the filename from the full path
        const filename = src.split('/').pop();
        
        // Map card images to different modal images
        const imageMap = {
            "1-7.png": "martin.png", 
            "1-8.png": "irina.png", 
            "1-10.png": "egor.png" 
        };
        
        const modalImageSrc = imageMap[filename] || src;
        
        console.log("Opening modal with image:", modalImageSrc); // Debug log
        
        modalImg.src = modalImageSrc;
        modal.style.display = "flex";
    }
    
    function closeModal() {
        modal.style.display = "none";
    }

    // Close on X button or click outside the inner box
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    // Start with all cards immediately visible at mixed depths.
    const INITIAL_Z_VALUES = [85, 110, 135, 160, 190, 230, 270, 305, 345, 390];
    imageData.forEach((data, i) => {
        boxes.push(new Box(INITIAL_Z_VALUES[i] || 220, data, i));
    });

    // Click on canvas — open modal only for stamp boxes (img 7, 8, 9)
    canvas.addEventListener("click", () => {
        let target = null;
        for (const box of boxes) {
            if (box.isHovered && box.stampConfig) {
                if (!target || box.z < target.z) target = box;
            }
        }
        if (target) {
            console.log("Clicked card:", target.img.src); // Debug log
            openModal(target.img.src);
        }
    });

    function animate(t) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        boxes.sort((a, b) => b.z - a.z);

        boxes.forEach(box => {
            box.update();
            box.render(t);
        });

        // Show popup for the front-most hovered box (smallest z)
        let closestHovered = null;
        for (const box of boxes) {
            if (box.isHovered) {
                if (!closestHovered || box.z < closestHovered.z) {
                    closestHovered = box;
                }
            }
        }

        if (closestHovered) {
            closestHovered.showPopup();
        } else {
            popup.style.display = "none";
        }

        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
};