// 3D WebGL Virtual World Engine for "قلعة المحارب" using Three.js

class WarriorCitadel3D {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        this.sanctums = [];
        this.particles = [];
        this.interactiveMeshes = [];
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        // Camera Navigation State
        this.targetCameraPos = new THREE.Vector3(0, 25, 60);
        this.targetLookAt = new THREE.Vector3(0, 5, 0);
        this.currentLookAt = new THREE.Vector3(0, 5, 0);
        this.isCinematicTour = false;
        this.tourAngle = 0;
        this.isMouseDown = false;
        this.prevMousePos = { x: 0, y: 0 };
        this.cameraAngle = { theta: 0, phi: 0.35, radius: 65 };

        this.init();
    }

    init() {
        // 1. Scene & Fog
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x06080d);
        this.scene.fog = new THREE.FogExp2(0x06080d, 0.011);

        // 2. Camera
        this.camera = new THREE.PerspectiveCamera(55, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.camera.position.set(0, 25, 65);

        // 3. Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;
        this.container.appendChild(this.renderer.domElement);

        // 4. Lighting
        this.initLighting();

        // 5. Environment (Ground, Sky, Runes)
        this.initEnvironment();

        // 6. 3D Sanctums
        this.initSanctums();

        // 7. Particle Systems
        this.initParticles();

        // 8. Event Listeners
        this.initEvents();

        // 9. Animation Loop
        this.animate();
    }

    initLighting() {
        // Deep Ambient Light
        const ambientLight = new THREE.AmbientLight(0x1a2233, 1.2);
        this.scene.add(ambientLight);

        // Moon Rim Light
        const moonLight = new THREE.DirectionalLight(0x88b0ff, 1.5);
        moonLight.position.set(40, 80, 50);
        this.scene.add(moonLight);

        // Warm Central Hearth Light
        this.centralLight = new THREE.PointLight(0xf59e0b, 3, 50, 1.5);
        this.centralLight.position.set(0, 6, 0);
        this.scene.add(this.centralLight);
    }

    initEnvironment() {
        // Cosmic Starfield
        const starGeo = new THREE.BufferGeometry();
        const starCount = 2000;
        const starPositions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount * 3; i += 3) {
            starPositions[i] = (Math.random() - 0.5) * 600;
            starPositions[i + 1] = Math.random() * 250 + 20;
            starPositions[i + 2] = (Math.random() - 0.5) * 600;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xfef08a, size: 1.2, transparent: true, opacity: 0.85 });
        this.starfield = new THREE.Points(starGeo, starMat);
        this.scene.add(this.starfield);

        // Obsidian Reflective Marble Floor
        const floorGeo = new THREE.PlaneGeometry(300, 300, 32, 32);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x090b10,
            roughness: 0.25,
            metalness: 0.8
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        this.scene.add(floor);

        // Golden Rune Rings on Ground
        for (let r = 10; r <= 55; r += 15) {
            const ringGeo = new THREE.RingGeometry(r - 0.15, r + 0.15, 64);
            const ringMat = new THREE.MeshBasicMaterial({ color: 0xd97706, side: THREE.DoubleSide, transparent: true, opacity: 0.25 });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = -Math.PI / 2;
            ring.position.y = 0.05;
            this.scene.add(ring);
        }

        // Citadel Outer Battlements / Columns
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x181a24, roughness: 0.6, metalness: 0.3 });
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2;
            const dist = 68;
            const px = Math.cos(angle) * dist;
            const pz = Math.sin(angle) * dist;
            const pMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 18, 12), pillarMat);
            pMesh.position.set(px, 9, pz);
            this.scene.add(pMesh);

            // Small torch on pillar
            const torch = new THREE.PointLight(0xf59e0b, 0.8, 15);
            torch.position.set(px, 18.5, pz);
            this.scene.add(torch);
        }
    }

    initSanctums() {
        // Material Palettes
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
        const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x11141c, metalness: 0.5, roughness: 0.4 });
        const redGlowMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xd97706, emissiveIntensity: 0.6 });
        const jadeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.4 });
        const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 });

        // 1. SANCTUM OF STOICISM (North / 0, 0, -35)
        const stoicGroup = new THREE.Group();
        stoicGroup.position.set(0, 0, -35);
        stoicGroup.userData = { id: 'sec-stoicism', name: 'معبد الرواقية والصخرة', targetPos: new THREE.Vector3(0, 10, -20), lookPos: new THREE.Vector3(0, 6, -35) };

        // Podium & 8 Columns
        const podium = new THREE.Mesh(new THREE.CylinderGeometry(8, 9, 1.5, 8), obsidianMat);
        stoicGroup.add(podium);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 9, 12), obsidianMat);
            col.position.set(Math.cos(a) * 6, 4.5, Math.sin(a) * 6);
            stoicGroup.add(col);
        }
        // Stoic Golden Brazier
        const brazier = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8), goldMat);
        brazier.position.set(0, 5, 0);
        stoicGroup.add(brazier);
        const stoicLight = new THREE.PointLight(0xf59e0b, 2.5, 25);
        stoicLight.position.set(0, 6, 0);
        stoicGroup.add(stoicLight);
        this.sanctums.push({ group: stoicGroup, rotSpeed: 0.01, floatMesh: brazier });
        this.scene.add(stoicGroup);
        this.registerInteractive(stoicGroup);

        // 2. MONOLITH OF NIETZSCHEAN POWER (West / -35, 0, 0)
        const nietzscheGroup = new THREE.Group();
        nietzscheGroup.position.set(-35, 0, 0);
        nietzscheGroup.userData = { id: 'sec-philosophies', name: 'مسلة إرادة القوة (نيتشه)', targetPos: new THREE.Vector3(-20, 10, 0), lookPos: new THREE.Vector3(-35, 6, 0) };

        const nPodium = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 10), obsidianMat);
        nietzscheGroup.add(nPodium);
        const monolith = new THREE.Mesh(new THREE.ConeGeometry(2.5, 14, 4), redGlowMat);
        monolith.position.set(0, 7, 0);
        nietzscheGroup.add(monolith);
        const nLight = new THREE.PointLight(0xef4444, 2.5, 25);
        nLight.position.set(0, 8, 0);
        nietzscheGroup.add(nLight);
        this.sanctums.push({ group: nietzscheGroup, rotSpeed: -0.015, floatMesh: monolith });
        this.scene.add(nietzscheGroup);
        this.registerInteractive(nietzscheGroup);

        // 3. SAMURAI TORII SHRINE (East / 35, 0, 0)
        const samuraiGroup = new THREE.Group();
        samuraiGroup.position.set(35, 0, 0);
        samuraiGroup.userData = { id: 'sec-dojo', name: 'مزار الساموراي والبوشيدو', targetPos: new THREE.Vector3(20, 10, 0), lookPos: new THREE.Vector3(35, 6, 0) };

        // Torii Gate Shape
        const postMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4 });
        const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 9, 8), postMat);
        postL.position.set(-3.5, 4.5, 0);
        const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 9, 8), postMat);
        postR.position.set(3.5, 4.5, 0);
        const beamTop = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 1), postMat);
        beamTop.position.set(0, 9, 0);
        samuraiGroup.add(postL, postR, beamTop);

        // Floating Jade Katana / Diamond
        const katanaOrb = new THREE.Mesh(new THREE.OctahedronGeometry(1.6), jadeMat);
        katanaOrb.position.set(0, 4.5, 0);
        samuraiGroup.add(katanaOrb);
        const samLight = new THREE.PointLight(0x10b981, 2.5, 25);
        samLight.position.set(0, 5, 0);
        samuraiGroup.add(samLight);
        this.sanctums.push({ group: samuraiGroup, rotSpeed: 0.012, floatMesh: katanaOrb });
        this.scene.add(samuraiGroup);
        this.registerInteractive(samuraiGroup);

        // 4. BEACON OF MEANING & FREEDOM (South / 0, 0, 35)
        const franklGroup = new THREE.Group();
        franklGroup.position.set(0, 0, 35);
        franklGroup.userData = { id: 'sec-rejection', name: 'منارة المعنى والحرية الوجودية', targetPos: new THREE.Vector3(0, 10, 20), lookPos: new THREE.Vector3(0, 6, 35) };

        const fPodium = new THREE.Mesh(new THREE.CylinderGeometry(6, 7, 1.2, 6), obsidianMat);
        franklGroup.add(fPodium);
        const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2), cyanMat);
        crystal.position.set(0, 6, 0);
        franklGroup.add(crystal);
        const fLight = new THREE.PointLight(0x38bdf8, 2.5, 25);
        fLight.position.set(0, 7, 0);
        franklGroup.add(fLight);
        this.sanctums.push({ group: franklGroup, rotSpeed: 0.008, floatMesh: crystal });
        this.scene.add(franklGroup);
        this.registerInteractive(franklGroup);

        // 5. CENTRAL PLAZA ARCHIVE & ORACLE (Center / 0, 0, 0)
        const centerGroup = new THREE.Group();
        centerGroup.position.set(0, 0, 0);
        centerGroup.userData = { id: 'sec-home', name: 'صرح الحكمة المركزي والميثاق', targetPos: new THREE.Vector3(0, 15, 25), lookPos: new THREE.Vector3(0, 4, 0) };

        const centerPodium = new THREE.Mesh(new THREE.CylinderGeometry(10, 12, 1.5, 32), obsidianMat);
        centerGroup.add(centerPodium);

        // Giant Golden Tome (Central Monument)
        const tome = new THREE.Mesh(new THREE.TorusKnotGeometry(2.2, 0.6, 64, 16), goldMat);
        tome.position.set(0, 6.5, 0);
        centerGroup.add(tome);
        this.sanctums.push({ group: centerGroup, rotSpeed: 0.006, floatMesh: tome });
        this.scene.add(centerGroup);
        this.registerInteractive(centerGroup);
    }

    registerInteractive(group) {
        group.traverse((child) => {
            if (child.isMesh) {
                child.userData = group.userData;
                this.interactiveMeshes.push(child);
            }
        });
    }

    initParticles() {
        // Floating Ember Dust Motes
        const emberCount = 350;
        const emberGeo = new THREE.BufferGeometry();
        const emberPos = new Float32Array(emberCount * 3);
        const emberSpeeds = [];

        for (let i = 0; i < emberCount * 3; i += 3) {
            emberPos[i] = (Math.random() - 0.5) * 120;
            emberPos[i + 1] = Math.random() * 25;
            emberPos[i + 2] = (Math.random() - 0.5) * 120;
            emberSpeeds.push({ y: Math.random() * 0.03 + 0.01, x: (Math.random() - 0.5) * 0.01 });
        }

        emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
        const emberMat = new THREE.PointsMaterial({
            color: 0xf59e0b,
            size: 1.5,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        this.emberSystem = new THREE.Points(emberGeo, emberMat);
        this.emberSpeeds = emberSpeeds;
        this.scene.add(this.emberSystem);
    }

    initEvents() {
        window.addEventListener('resize', () => {
            if (!this.container) return;
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        });

        // Mouse Drag Orbit
        this.container.addEventListener('mousedown', (e) => {
            this.isMouseDown = true;
            this.isCinematicTour = false;
            this.prevMousePos = { x: e.clientX, y: e.clientY };
        });

        window.addEventListener('mouseup', () => {
            this.isMouseDown = false;
        });

        this.container.addEventListener('mousemove', (e) => {
            const rect = this.container.getBoundingClientRect();
            this.mouse.x = ((e.clientX - rect.left) / this.container.clientWidth) * 2 - 1;
            this.mouse.y = -((e.clientY - rect.top) / this.container.clientHeight) * 2 + 1;

            if (this.isMouseDown) {
                const deltaX = e.clientX - this.prevMousePos.x;
                const deltaY = e.clientY - this.prevMousePos.y;
                this.cameraAngle.theta -= deltaX * 0.005;
                this.cameraAngle.phi = Math.max(0.15, Math.min(1.2, this.cameraAngle.phi - deltaY * 0.005));
                this.prevMousePos = { x: e.clientX, y: e.clientY };
                this.updateOrbitPosition();
            } else {
                this.checkHover();
            }
        });

        // Click to Fly into 3D Sanctum
        this.container.addEventListener('click', () => {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.interactiveMeshes);
            if (intersects.length > 0) {
                const hit = intersects[0].object;
                if (hit.userData && hit.userData.id) {
                    this.flyToSanctum(hit.userData);
                }
            }
        });
    }

    checkHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactiveMeshes);
        const hoverTooltip = document.getElementById('world-hover-tooltip');

        if (intersects.length > 0) {
            this.container.style.cursor = 'pointer';
            const data = intersects[0].object.userData;
            if (hoverTooltip && data.name) {
                hoverTooltip.textContent = `⚡ ادخل: ${data.name}`;
                hoverTooltip.style.opacity = '1';
            }
        } else {
            this.container.style.cursor = 'grab';
            if (hoverTooltip) hoverTooltip.style.opacity = '0';
        }
    }

    updateOrbitPosition() {
        const x = this.cameraAngle.radius * Math.sin(this.cameraAngle.phi) * Math.sin(this.cameraAngle.theta);
        const y = this.cameraAngle.radius * Math.cos(this.cameraAngle.phi);
        const z = this.cameraAngle.radius * Math.sin(this.cameraAngle.phi) * Math.cos(this.cameraAngle.theta);
        this.targetCameraPos.set(x, Math.max(8, y), z);
        this.targetLookAt.set(0, 5, 0);
    }

    flyToSanctum(userData) {
        window.soundEngine.playClick();
        this.isCinematicTour = false;
        if (userData.targetPos) this.targetCameraPos.copy(userData.targetPos);
        if (userData.lookPos) this.targetLookAt.copy(userData.lookPos);

        // Trigger UI Section open
        if (userData.id && window.openSectionModal) {
            setTimeout(() => {
                window.openSectionModal(userData.id);
            }, 600);
        }
    }

    toggleCinematicTour() {
        this.isCinematicTour = !this.isCinematicTour;
        return this.isCinematicTour;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        const time = this.clock.getElapsedTime();

        // 1. Rotate Sanctum Monuments
        this.sanctums.forEach((s) => {
            if (s.floatMesh) {
                s.floatMesh.rotation.y += s.rotSpeed;
                s.floatMesh.position.y = (s.group.userData.id === 'sec-home' ? 6.5 : 5) + Math.sin(time * 2 + s.group.position.x) * 0.4;
            }
        });

        // 2. Animate Ember Particles
        if (this.emberSystem) {
            const positions = this.emberSystem.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                const idx = i / 3;
                positions[i + 1] += this.emberSpeeds[idx].y;
                positions[i] += this.emberSpeeds[idx].x;
                if (positions[i + 1] > 30) {
                    positions[i + 1] = 0.5;
                }
            }
            this.emberSystem.geometry.attributes.position.needsUpdate = true;
        }

        // 3. Central Hearth Flame Flicker
        if (this.centralLight) {
            this.centralLight.intensity = 2.5 + Math.sin(time * 8) * 0.4 + (Math.random() - 0.5) * 0.2;
        }

        // 4. Cinematic Tour Camera Motion
        if (this.isCinematicTour) {
            this.tourAngle += 0.003;
            const dist = 55 + Math.sin(this.tourAngle * 0.5) * 10;
            this.targetCameraPos.set(
                Math.sin(this.tourAngle) * dist,
                18 + Math.sin(this.tourAngle * 2) * 5,
                Math.cos(this.tourAngle) * dist
            );
            this.targetLookAt.set(0, 4, 0);
        }

        // 5. Smooth Camera Interpolation (Lerp)
        this.camera.position.lerp(this.targetCameraPos, 0.05);
        this.currentLookAt.lerp(this.targetLookAt, 0.05);
        this.camera.lookAt(this.currentLookAt);

        // 6. Render
        this.renderer.render(this.scene, this.camera);
    }
}

window.initWarriorCitadel3D = (containerId) => {
    window.citadel3DInstance = new WarriorCitadel3D(containerId);
};
