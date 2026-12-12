
document.addEventListener("DOMContentLoaded", () => {

    // NAVBAR SCROLL EFFECT
    const navbar = document.querySelector(".navbar");

    function updateNavbar() {
        if (!navbar) return;

        navbar.classList.toggle(
            "scrolled",
            window.scrollY > 30
        );
    }

    window.addEventListener("scroll", updateNavbar, {
        passive: true
    });

    updateNavbar();


    // SCROLL REVEAL
    const revealElements = document.querySelectorAll(
        ".stat-item, .category-card, .section-heading"
    );

    revealElements.forEach(element => {
        element.classList.add("reveal");
    });

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    } else {
        revealElements.forEach(element => {
            element.classList.add("visible");
        });
    }


    // ANIMATED STATISTICS
    const counters = document.querySelectorAll(".count-up");

    const counterObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            const counter = entry.target;
            const target = Number(counter.dataset.count);
            const suffix = counter.dataset.suffix || "";
            const duration = 1800;
            const startTime = performance.now();

            function updateCounter(currentTime) {

                const progress = Math.min(
                    (currentTime - startTime) / duration,
                    1
                );

                const eased = 1 - Math.pow(1 - progress, 4);

                const currentValue = Math.floor(
                    target * eased
                );

                counter.textContent =
                    currentValue.toLocaleString() + suffix;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent =
                        target.toLocaleString() + suffix;
                }
            }

            requestAnimationFrame(updateCounter);
            counterObserver.unobserve(counter);

        });

    }, {
        threshold: 0.5
    });

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });


    // 3D LAPTOP MOUSE MOVEMENT
    const heroVisual = document.querySelector(".hero-visual");
    const learningCard = document.querySelector(".learning-card");

    if (heroVisual && learningCard && window.matchMedia("(pointer: fine)").matches) {

        heroVisual.addEventListener("mousemove", event => {

            const rect = heroVisual.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            const rotateY = (x - 0.5) * 12;
            const rotateX = (0.5 - y) * 10;

            learningCard.style.transform =
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        });

        heroVisual.addEventListener("mouseleave", () => {
            learningCard.style.transform =
                "rotateX(0deg) rotateY(0deg)";
        });
    }


    // CATEGORY CARD 3D TILT
    const categoryCards = document.querySelectorAll(".category-card");

    if (window.matchMedia("(pointer: fine)").matches) {

        categoryCards.forEach(card => {

            card.addEventListener("mousemove", event => {

                const rect = card.getBoundingClientRect();

                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;

                const rotateY = (x - 0.5) * 10;
                const rotateX = (0.5 - y) * 10;

                card.style.transform =
                    `perspective(800px) translateY(-8px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });

            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });

        });
    }


    // THREE.JS FLOATING 3D OBJECTS
    const sceneContainer = document.getElementById("threeScene");

    if (!sceneContainer || !window.THREE) {
        console.warn("Three.js scene unavailable.");
        return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        sceneContainer.clientWidth / sceneContainer.clientHeight,
        0.1,
        100
    );

    camera.position.z = 8;

    let renderer;

    try {

        renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

    } catch (error) {
        console.warn("3D graphics are not supported.", error);
        return;
    }

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
    );

    renderer.setSize(
        sceneContainer.clientWidth,
        sceneContainer.clientHeight
    );

    sceneContainer.appendChild(renderer.domElement);


    // LIGHTS
    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        1.5
    );

    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(
        0xffffff,
        2
    );

    pointLight.position.set(3, 4, 6);
    scene.add(pointLight);


    // 3D OBJECTS
    const objects = [];

    function addObject(geometry, color, x, y, z, size) {

        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.35,
            metalness: 0.15
        });

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(x, y, z);
        mesh.scale.setScalar(size);

        scene.add(mesh);

        objects.push({
            mesh: mesh,
            initialX: x,
            initialY: y,
            speed: 0.5 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2
        });
    }

    addObject(
        new THREE.IcosahedronGeometry(0.65, 0),
        0x6256D9,
        -2.5, 1.2, -1,
        0.8
    );

    addObject(
        new THREE.TorusGeometry(0.55, 0.16, 16, 60),
        0x3BC1A8,
        2.3, 1.4, -1,
        0.9
    );

    addObject(
        new THREE.OctahedronGeometry(0.65),
        0xE9B96E,
        2.6, -1.3, -1,
        0.7
    );

    addObject(
        new THREE.DodecahedronGeometry(0.55),
        0x6E8CFB,
        -2.4, -1.3, -1,
        0.8
    );


    // MOUSE PARALLAX
    let mouseX = 0;
    let mouseY = 0;

    sceneContainer.addEventListener("pointermove", event => {

        const rect = sceneContainer.getBoundingClientRect();

        mouseX =
            ((event.clientX - rect.left) / rect.width - 0.5) * 2;

        mouseY =
            ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    });


    // SCROLL MOTION
    let scrollPosition = 0;

    window.addEventListener("scroll", () => {
        scrollPosition = window.scrollY;
    }, {
        passive: true
    });


    // ANIMATION LOOP
    const clock = new THREE.Clock();

    function animate() {

        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        objects.forEach((item, index) => {

            const mesh = item.mesh;

            mesh.rotation.x += 0.004 * item.speed;
            mesh.rotation.y += 0.006 * item.speed;

            mesh.position.y =
                item.initialY +
                Math.sin(time * item.speed + item.phase) * 0.22;

            mesh.position.x =
                item.initialX +
                Math.sin(time * 0.4 + item.phase) * 0.12;

            mesh.position.z =
                -1 +
                Math.sin(time * 0.6 + index) * 0.18;

        });

        // Smooth camera movement
        camera.position.x +=
            (mouseX * 0.35 - camera.position.x) * 0.035;

        camera.position.y +=
            (-mouseY * 0.25 - camera.position.y) * 0.035;

        // Gentle depth movement while scrolling
        camera.position.z =
            8 + Math.min(scrollPosition * 0.001, 0.8);

        renderer.render(scene, camera);
    }

    animate();


    // RESPONSIVE RESIZE
    window.addEventListener("resize", () => {

        const width = sceneContainer.clientWidth;
        const height = sceneContainer.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);

    });

});
