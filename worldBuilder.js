import * as THREE from 'three';

/* ==================== TEKSTUR PAPAN PETUNJUK ==================== */

function createSignboardTexture(title, isWarning = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isWarning ? '#7f1d1d' : '#1e3a5f';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = isWarning ? '#fca5a5' : '#ffd166';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 484, 292);

    ctx.fillStyle = isWarning ? '#fef08a' : '#7dd3fc';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isWarning ? '⚠️ PERINGATAN' : '🧭 PETUNJUK WILAYAH', 256, 78);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    const words = title.split(' ');
    let line = '';
    let y = 152;
    for (const w of words) {
        const test = line + w + ' ';
        if (ctx.measureText(test).width > 430 && line !== '') {
            ctx.fillText(line.trim(), 256, y);
            line = w + ' ';
            y += 44;
        } else {
            line = test;
        }
    }
    ctx.fillText(line.trim(), 256, y);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* ==================== KARAKTER PEMAIN (VISUAL DETAIL) ==================== */

export function createCartoonCharacter(charData) {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const clothMat = new THREE.MeshStandardMaterial({ color: charData.color, roughness: 0.45 });
    const darkClothMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(charData.color).multiplyScalar(0.68),
        roughness: 0.55
    });
    const accentMat = new THREE.MeshStandardMaterial({ color: charData.accentColor, roughness: 0.35 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.45, roughness: 0.3 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcdb2, roughness: 0.55 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.75 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

    // --- BADAN & TUNIK PETUALANG ---
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.2, 16), pantsMat);
    pelvis.position.y = 0.64;

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.72, 16), clothMat);
    torso.position.y = 1.04;
    torso.castShadow = true;

    const tunicHem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.39, 0.22, 16), darkClothMat);
    tunicHem.position.y = 0.68;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.38;

    // Sabuk & Gesper Emas
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.365, 0.11, 16), bootMat);
    belt.position.y = 0.74;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.06), goldMat);
    buckle.position.set(0, 0.74, 0.35);

    // Ransel Petualang di Punggung (agar tampilan dari belakang keren & hidup)
    const backpackGroup = new THREE.Group();
    backpackGroup.position.set(0, 1.05, -0.31);
    const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.22), bootMat);
    packMain.castShadow = true;
    const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.24), darkClothMat);
    packFlap.position.y = 0.19;
    const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.46, 12), accentMat);
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.31, 0);
    const claspL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.04), goldMat);
    claspL.position.set(-0.12, 0.12, -0.12);
    const claspR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.04), goldMat);
    claspR.position.set(0.12, 0.12, -0.12);
    backpackGroup.add(packMain, packFlap, bedroll, claspL, claspR);

    // --- KEPALA, RAMBUT, WAJAH & TOPI ---
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.74;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 12), skinMat);
    neck.position.y = -0.32;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 18), skinMat);
    head.castShadow = true;

    // Telinga
    [-0.33, 0.33].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), skinMat);
        ear.scale.set(0.55, 0.9, 0.7);
        ear.position.set(ex, -0.02, 0);
        headGroup.add(ear);
    });

    // Rambut Bervolume (bagian atas + helai belakang + poni)
    const hairTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.355, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
        hairMat
    );
    hairTop.position.y = 0.03;

    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), hairMat);
    backHair.scale.set(1.15, 0.85, 0.75);
    backHair.position.set(0, -0.08, -0.22);

    const hairTuftL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), hairMat);
    hairTuftL.position.set(-0.14, -0.2, -0.28);
    hairTuftL.rotation.set(-0.4, 0, 0.25);

    const hairTuftR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), hairMat);
    hairTuftR.position.set(0.14, -0.2, -0.28);
    hairTuftR.rotation.set(-0.4, 0, -0.25);

    // Wajah Ekspresif (Mata bersinar, alis, hidung, senyum)
    [-0.115, 0.115].forEach((ex) => {
        const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeWhiteMat);
        eyeWhite.position.set(ex, 0.02, 0.305);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), eyePupilMat);
        pupil.position.set(ex, 0.02, 0.345);
        const shine = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), eyeWhiteMat);
        shine.position.set(ex + 0.014, 0.034, 0.372);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.02), hairMat);
        brow.position.set(ex, 0.095, 0.325);
        brow.rotation.z = ex < 0 ? 0.12 : -0.12;
        headGroup.add(eyeWhite, pupil, shine, brow);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
    nose.position.set(0, -0.03, 0.35);

    const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.06, 0.014, 6, 12, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0x991b1b })
    );
    smile.rotation.x = Math.PI;
    smile.position.set(0, -0.09, 0.325);

    // Topi Khas Tiap Karakter
    const hatGroup = new THREE.Group();
    hatGroup.position.y = 0.26;
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.055, 20), accentMat);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.08, 18), goldMat);
    hatBand.position.y = 0.06;

    if (charData.hatType === 'wizard') {
        const coneLower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.33, 0.38, 16), clothMat);
        coneLower.position.y = 0.22;
        const coneUpper = new THREE.Mesh(new THREE.ConeGeometry(0.185, 0.42, 16), clothMat);
        coneUpper.position.set(-0.04, 0.56, -0.03);
        coneUpper.rotation.z = 0.18;
        const starGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
        starGem.position.set(0, 0.16, 0.31);
        hatGroup.add(coneLower, coneUpper, starGem);
    } else {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.3, 18), clothMat);
        crown.position.y = 0.18;
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.32, 8), goldMat);
        feather.position.set(0.31, 0.26, -0.05);
        feather.rotation.z = -0.45;
        hatGroup.add(crown, feather);
    }
    hatGroup.add(hatBrim, hatBand);
    headGroup.add(neck, head, hairTop, backHair, hairTuftL, hairTuftR, nose, smile, hatGroup);

    // --- LENGAN & TANGAN ---
    function buildArm(isLeft) {
        const sign = isLeft ? -1 : 1;
        const armPivot = new THREE.Group();
        armPivot.position.set(sign * 0.39, 1.3, 0);

        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), clothMat);
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.26, 10), clothMat);
        sleeve.position.y = -0.14;
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.05, 10), accentMat);
        cuff.position.y = -0.28;
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.072, 0.22, 10), skinMat);
        forearm.position.y = -0.4;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
        hand.position.y = -0.52;

        armPivot.add(shoulder, sleeve, cuff, forearm, hand);
        return armPivot;
    }

    const leftArm = buildArm(true);
    const rightArm = buildArm(false);

    // --- KAKI & SEPATU BOOT ---
    function buildLeg(isLeft) {
        const sign = isLeft ? -1 : 1;
        const legPivot = new THREE.Group();
        legPivot.position.set(sign * 0.16, 0.58, 0);

        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.092, 0.36, 12), pantsMat);
        thigh.position.y = -0.18;

        const bootCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.102, 0.07, 12), accentMat);
        bootCuff.position.y = -0.37;

        const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.105, 0.14, 12), bootMat);
        bootShaft.position.y = -0.46;

        const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.3), bootMat);
        bootFoot.position.set(0, -0.525, 0.045);

        legPivot.add(thigh, bootCuff, bootShaft, bootFoot);
        return legPivot;
    }

    const leftLeg = buildLeg(true);
    const rightLeg = buildLeg(false);

    bodyPivot.add(pelvis, torso, tunicHem, collar, belt, buckle, backpackGroup, headGroup, leftArm, rightArm, leftLeg, rightLeg);
    root.userData = { bodyPivot, leftArm, rightArm, leftLeg, rightLeg };
    return root;
}

/* ==================== ELEMEN LINGKUNGAN DASAR ==================== */

function createGroundSegment(centerZ, lengthZ, colorHex) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(36, 1.2, lengthZ),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 })
    );
    mesh.position.set(0, -0.6, centerZ);
    mesh.receiveShadow = true;
    return mesh;
}

function createSteppingPath(startZ, endZ, stoneColorHex) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: stoneColorHex, roughness: 0.75 });
    for (let z = startZ; z >= endZ; z -= 2.1) {
        const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.1, 10), mat);
        stone.scale.set(1.35, 1, 0.75);
        stone.position.set(Math.sin(z * 0.4) * 0.35, 0.03, z);
        stone.receiveShadow = true;
        group.add(stone);
    }
    return group;
}

function createFluffyCloud(x, y, z, scale = 1) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    [
        [0, 0, 0, 1.2],
        [-1.0, -0.15, 0.1, 0.9],
        [1.05, -0.1, -0.1, 0.95],
        [0.35, 0.45, 0, 0.85]
    ].forEach(([px, py, pz, r]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
        puff.position.set(px, py, pz);
        group.add(puff);
    });
    group.scale.setScalar(scale);
    group.position.set(x, y, z);
    return { type: 'cloud', mesh: group, speed: 0.45 + Math.random() * 0.3 };
}

/* ==================== POHON UTUH & RINDANG (TIDAK MENDELEP) ==================== */

function createStylizedTree(x, z, scale = 1, foliageColor = 0x38b000, isTropical = false) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.38, 2.5, 12),
        new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.85 })
    );
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    group.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.6 });
    const highlightLeafMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(foliageColor).offsetHSL(0.02, 0.05, 0.08),
        roughness: 0.55
    });

    if (isTropical) {
        [
            [0, 3.05, 0, 1.48, leafMat],
            [-0.78, 2.6, 0.32, 1.08, highlightLeafMat],
            [0.78, 2.65, -0.28, 1.08, leafMat],
            [0, 3.72, 0, 1.0, highlightLeafMat]
        ].forEach(([lx, ly, lz, r, mat]) => {
            const c = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
            c.position.set(lx, ly, lz);
            c.castShadow = true;
            group.add(c);
        });
    } else {
        // 3 tingkat mahkota cemara ajaib yang berdiri kokoh di atas batang (y = 2.35, 3.4, 4.35)
        [
            [2.35, 1.65, 1.85, leafMat],
            [3.4, 1.32, 1.6, highlightLeafMat],
            [4.35, 0.92, 1.35, leafMat]
        ].forEach(([cy, rad, h, mat]) => {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 14), mat);
            cone.position.y = cy;
            cone.castShadow = true;
            group.add(cone);
        });
    }

    group.scale.setScalar(scale);
    group.position.set(x, 0, z);
    return group;
}

function createTreeStumpPedestal(x, z, scale = 1) {
    const group = new THREE.Group();
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.88 });
    const ringWoodMat = new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.7 });

    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.66, 0.58, 14), barkMat);
    stump.position.y = 0.29;
    stump.castShadow = true;

    const topCut = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.03, 14), ringWoodMat);
    topCut.position.y = 0.585;

    group.add(stump, topCut);
    group.scale.setScalar(scale);
    group.position.set(x, 0, z);
    return group;
}

function createFlowerBush(x, z, scale = 1, bushColor = 0x2b9348, flowerColor = 0xffbe0b) {
    const group = new THREE.Group();
    const bushMat = new THREE.MeshStandardMaterial({ color: bushColor, roughness: 0.75 });
    [
        [0, 0.55, 0, 0.72],
        [-0.48, 0.42, 0.18, 0.52],
        [0.48, 0.45, -0.15, 0.54]
    ].forEach(([bx, by, bz, r]) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bushMat);
        b.position.set(bx, by, bz);
        b.castShadow = true;
        group.add(b);
    });

    const flMat = new THREE.MeshStandardMaterial({ color: flowerColor, emissive: flowerColor, emissiveIntensity: 0.2 });
    [[-0.25, 0.98, 0.35], [0.3, 0.92, 0.25], [0, 1.15, -0.2]].forEach(([fx, fy, fz]) => {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), flMat);
        fl.position.set(fx, fy, fz);
        group.add(fl);
    });

    group.scale.setScalar(scale);
    group.position.set(x, 0, z);
    return group;
}

function createFivePetalFlower(petalColor, scale = 1) {
    const flower = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({
        color: petalColor,
        emissive: petalColor,
        emissiveIntensity: 0.18,
        side: THREE.DoubleSide
    });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xffd166 });

    const center = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), centerMat);
    center.scale.set(1, 0.5, 1);
    flower.add(center);

    for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5;
        const petal = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), petalMat);
        petal.rotation.x = -Math.PI / 2;
        petal.position.set(Math.cos(angle) * 0.13, 0.01, Math.sin(angle) * 0.13);
        flower.add(petal);
    }

    flower.scale.setScalar(scale);
    return flower;
}

function createRock(x, z, scale = 1, colorHex = 0x64748b) {
    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85, 1),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9, flatShading: true })
    );
    rock.scale.set(scale * 1.15, scale * 0.85, scale);
    rock.position.set(x, 0.45 * scale, z);
    rock.castShadow = true;
    return rock;
}

function createFallenLogObstacle(x, z, width = 5.2) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.4, width, 12),
        new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.85 })
    );
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(x, 0.36, z);
    mesh.castShadow = true;
    return { mesh, x, z, halfWidth: width * 0.5, height: 0.72 };
}

/* ==================== HEWAN & FLORA DETAIL ==================== */

function createOrganicFlyingBird(x, y, z, bodyColor = 0x3a86ff, wingColor = 0xfefae0) {
    const bird = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.5 });
    const wingMat = new THREE.MeshStandardMaterial({ color: wingColor, roughness: 0.5, side: THREE.DoubleSide });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xffb703 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bodyMat);
    body.scale.set(0.85, 0.8, 1.55);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bodyMat);
    head.position.set(0, 0.08, 0.3);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.06, 0.46);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 6), bodyMat);
    tail.rotation.x = -Math.PI / 2.2;
    tail.position.set(0, 0.04, -0.36);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.35, 0.25, 0.75, 0.05);
    wingShape.quadraticCurveTo(0.4, -0.15, 0, -0.12);
    const wingGeo = new THREE.ShapeGeometry(wingShape);

    const leftWing = new THREE.Group();
    const lMesh = new THREE.Mesh(wingGeo, wingMat);
    lMesh.rotation.x = -Math.PI / 2;
    lMesh.scale.x = -1;
    leftWing.add(lMesh);

    const rightWing = new THREE.Group();
    const rMesh = new THREE.Mesh(wingGeo, wingMat);
    rMesh.rotation.x = -Math.PI / 2;
    rightWing.add(rMesh);

    bird.add(body, head, beak, tail, leftWing, rightWing);
    bird.position.set(x, y, z);
    return {
        type: 'bird',
        mesh: bird,
        leftWing,
        rightWing,
        baseX: x,
        baseZ: z,
        phase: Math.random() * Math.PI * 2
    };
}

function createSquirrelEatingNut(x, y, z) {
    const group = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.7 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfde4cf, roughness: 0.8 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const nutMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.55 });
    const nutCapMat = new THREE.MeshStandardMaterial({ color: 0x4a2c11, roughness: 0.8 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 14), furMat);
    body.scale.set(0.95, 1.25, 0.95);
    body.position.y = 0.32;

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bellyMat);
    belly.position.set(0, 0.32, 0.11);

    [-0.14, 0.14].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), furMat);
        leg.scale.set(0.9, 0.7, 1.45);
        leg.position.set(lx, 0.08, 0.11);
        group.add(leg);
    });

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.64, 0.04);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 14), furMat);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bellyMat);
    snout.position.set(0, -0.03, 0.15);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
    nose.position.set(0, 0.0, 0.25);

    [-0.11, 0.11].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), furMat);
        ear.scale.set(0.7, 1.35, 0.6);
        ear.position.set(ex, 0.18, -0.02);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
        eye.position.set(ex * 0.95, 0.04, 0.16);
        const shine = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), eyeWhite);
        shine.position.set(ex * 0.95 + 0.01, 0.05, 0.19);
        headPivot.add(ear, eye, shine);
    });
    headPivot.add(head, snout, nose);

    // Tangan memegang buah kenari/acorn dua warna
    const pawGroup = new THREE.Group();
    pawGroup.position.set(0, 0.4, 0.23);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.14, 4, 6), furMat);
    armL.position.set(-0.1, 0, 0);
    armL.rotation.z = -0.4;
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.14, 4, 6), furMat);
    armR.position.set(0.1, 0, 0);
    armR.rotation.z = 0.4;

    const acornBody = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), nutMat);
    acornBody.scale.set(0.85, 1.15, 0.85);
    acornBody.position.set(0, 0.01, 0.06);
    const acornCap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), nutCapMat);
    acornCap.position.set(0, 0.04, 0.06);
    pawGroup.add(armL, armR, acornBody, acornCap);

    // Ekor lebat melengkung ke atas
    const tail = new THREE.Group();
    tail.position.set(0, 0.24, -0.18);
    const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), furMat);
    t1.position.set(0, 0.16, -0.09);
    const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), furMat);
    t2.position.set(0, 0.42, -0.14);
    const t3 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), bellyMat);
    t3.position.set(0, 0.62, -0.05);
    tail.add(t1, t2, t3);

    group.add(body, belly, headPivot, pawGroup, tail);
    group.scale.setScalar(1.18);
    group.position.set(x, y, z);
    group.rotation.y = 0.9;
    return { type: 'squirrelEating', mesh: group, headPivot, pawGroup, tail, phase: 0.4 };
}

function createBrownRabbitWithFaceAndLegs(x, z) {
    const group = new THREE.Group();
    const brownFur = new THREE.MeshStandardMaterial({ color: 0xa47148, roughness: 0.75 });
    const innerEarMat = new THREE.MeshStandardMaterial({ color: 0xf4acb7, roughness: 0.7 });
    const tailWhite = new THREE.MeshStandardMaterial({ color: 0xfefae0, roughness: 0.8 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), brownFur);
    body.scale.set(0.95, 0.95, 1.3);
    body.position.y = 0.28;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), brownFur);
    head.position.set(0, 0.48, 0.24);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), innerEarMat);
    nose.position.set(0, 0.46, 0.44);

    [-0.08, 0.08].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.26, 4, 8), brownFur);
        ear.position.set(ex, 0.76, 0.2);
        ear.rotation.z = ex > 0 ? -0.14 : 0.14;

        const earIn = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.2, 4, 6), innerEarMat);
        earIn.position.set(ex, 0.76, 0.22);
        earIn.rotation.z = ex > 0 ? -0.14 : 0.14;

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), eyeMat);
        eye.position.set(ex * 1.4, 0.51, 0.39);

        const frontLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 4, 6), brownFur);
        frontLeg.position.set(ex * 1.3, 0.12, 0.22);

        group.add(ear, earIn, eye, frontLeg);
    });

    const hindL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), brownFur);
    hindL.scale.set(0.8, 0.85, 1.5);
    hindL.position.set(-0.16, 0.12, -0.12);

    const hindR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), brownFur);
    hindR.scale.set(0.8, 0.85, 1.5);
    hindR.position.set(0.16, 0.12, -0.12);

    const fluffyTail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), tailWhite);
    fluffyTail.position.set(0, 0.3, -0.34);

    group.add(body, head, nose, hindL, hindR, fluffyTail);
    group.position.set(x, 0, z);
    return { type: 'brownRabbit', mesh: group, hindL, hindR, baseZ: z, phase: 0.8 };
}

function createPrettyButterfly(x, z, color1, color2) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.025, 0.18, 4, 6),
        new THREE.MeshBasicMaterial({ color: 0x1e293b })
    );
    body.rotation.x = Math.PI / 2;

    const wingMat1 = new THREE.MeshStandardMaterial({ color: color1, side: THREE.DoubleSide, emissive: color1, emissiveIntensity: 0.25 });
    const wingMat2 = new THREE.MeshStandardMaterial({ color: color2, side: THREE.DoubleSide });

    const leftWing = new THREE.Group();
    const lwTop = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), wingMat1);
    lwTop.rotation.x = -Math.PI / 2;
    lwTop.position.set(-0.14, 0, 0.06);
    const lwBot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), wingMat2);
    lwBot.rotation.x = -Math.PI / 2;
    lwBot.position.set(-0.11, 0, -0.09);
    leftWing.add(lwTop, lwBot);

    const rightWing = new THREE.Group();
    const rwTop = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), wingMat1);
    rwTop.rotation.x = -Math.PI / 2;
    rwTop.position.set(0.14, 0, 0.06);
    const rwBot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), wingMat2);
    rwBot.rotation.x = -Math.PI / 2;
    rwBot.position.set(0.11, 0, -0.09);
    rightWing.add(rwTop, rwBot);

    group.add(body, leftWing, rightWing);
    group.position.set(x, 1.45, z);
    return { type: 'butterfly', mesh: group, leftWing, rightWing, baseX: x, baseZ: z, phase: Math.random() * 6 };
}

function createBananaTreeWithFruits(x, z, scale = 1) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.28, 2.7, 10),
        new THREE.MeshStandardMaterial({ color: 0x6a994e, roughness: 0.75 })
    );
    trunk.position.y = 1.35;
    group.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x38b000, side: THREE.DoubleSide, roughness: 0.6 });
    for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 1.65), leafMat);
        frond.position.set(Math.cos(ang) * 0.72, 2.65, Math.sin(ang) * 0.72);
        frond.rotation.y = -ang + Math.PI / 2;
        frond.rotation.x = 0.35;
        group.add(frond);
    }

    const bananaMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.25 });
    for (let b = 0; b < 5; b++) {
        const ba = (b * Math.PI * 2) / 5;
        const banana = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 4, 8), bananaMat);
        banana.position.set(Math.cos(ba) * 0.24, 2.25 - (b % 2) * 0.14, Math.sin(ba) * 0.24);
        banana.rotation.z = 0.25;
        group.add(banana);
    }

    group.scale.setScalar(scale);
    group.position.set(x, 0, z);
    return group;
}

function createMonkeyEatingBanana(x, z) {
    const group = new THREE.Group();
    const brownFur = new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.75 });
    const faceSkin = new THREE.MeshStandardMaterial({ color: 0xfde4cf, roughness: 0.7 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const bananaMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.25 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), brownFur);
    body.scale.set(0.95, 1.2, 0.9);
    body.position.y = 0.36;

    [-0.14, 0.14].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.22, 4, 6), brownFur);
        leg.position.set(lx, 0.12, 0.14);
        leg.rotation.x = Math.PI / 2.4;
        group.add(leg);
    });

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.74, 0.04);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), brownFur);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), faceSkin);
    muzzle.position.set(0, -0.03, 0.14);

    [-0.22, 0.22].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), faceSkin);
        ear.position.set(ex, 0.02, 0);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
        eye.position.set(ex * 0.35, 0.05, 0.21);
        headPivot.add(ear, eye);
    });
    headPivot.add(head, muzzle);

    const handGroup = new THREE.Group();
    handGroup.position.set(0, 0.46, 0.26);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 6), brownFur);
    armL.position.set(-0.14, 0, 0);
    armL.rotation.z = -0.35;
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 6), brownFur);
    armR.position.set(0.14, 0, 0);
    armR.rotation.z = 0.35;
    const banana = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 8), bananaMat);
    banana.position.set(0, 0.06, 0.06);
    banana.rotation.x = -0.4;
    handGroup.add(armL, armR, banana);

    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 14, Math.PI * 1.3), brownFur);
    tail.rotation.y = Math.PI / 2;
    tail.position.set(0, 0.36, -0.28);

    group.add(body, headPivot, handGroup, tail);
    group.position.set(x, 0, z);
    group.rotation.y = 0.5;
    return { type: 'monkeyEating', mesh: group, headPivot, handGroup, tail, phase: 0.3 };
}

/* ==================== KOMODO DETAIL (PULAU KOMODO) ==================== */

function createDetailedKomodo(x, z, isDrinking = false) {
    const group = new THREE.Group();
    const darkScaleMat = new THREE.MeshStandardMaterial({ color: 0x4b472b, roughness: 0.78 });
    const oliveScaleMat = new THREE.MeshStandardMaterial({ color: 0x686238, roughness: 0.82 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x8f8656, roughness: 0.85 });
    const clawMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.5 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xd97706, emissiveIntensity: 0.4 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const tongueMat = new THREE.MeshBasicMaterial({ color: 0xe63946, side: THREE.DoubleSide });

    // Badan berotot berprofil organik (LatheGeometry)
    const torsoPoints = [
        new THREE.Vector2(0.01, -0.95),
        new THREE.Vector2(0.26, -0.78),
        new THREE.Vector2(0.42, -0.35),
        new THREE.Vector2(0.46, 0.1),
        new THREE.Vector2(0.38, 0.55),
        new THREE.Vector2(0.26, 0.85),
        new THREE.Vector2(0.01, 0.96)
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPoints, 16), darkScaleMat);
    torso.rotation.x = Math.PI / 2;
    torso.scale.set(1.18, 1.0, 0.76);
    torso.position.y = 0.42;
    torso.castShadow = true;

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), bellyMat);
    belly.scale.set(1.12, 0.52, 1.95);
    belly.position.set(0, 0.28, -0.05);

    // Sisik punggung & bercak kulit komodo
    for (let s = -4; s <= 4; s++) {
        const ridge = new THREE.Mesh(new THREE.SphereGeometry(0.08 - Math.abs(s) * 0.007, 8, 8), oliveScaleMat);
        ridge.scale.set(1.3, 0.65, 1.2);
        ridge.position.set(0, 0.72 - Math.abs(s) * 0.025, s * 0.17);
        group.add(ridge);
    }

    // 4 Kaki Kekar Reptil + Telapak & Cakar
    [
        [-0.44, 0.52, 0.25], [0.44, 0.52, -0.25],
        [-0.46, -0.52, -0.2], [0.46, -0.52, 0.2]
    ].forEach(([lx, lz, yaw]) => {
        const legGroup = new THREE.Group();
        legGroup.position.set(lx, 0.34, lz);
        legGroup.rotation.y = yaw;

        const sign = lx > 0 ? 1 : -1;
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 8), darkScaleMat);
        thigh.position.set(sign * 0.08, -0.04, 0);
        thigh.rotation.z = sign * 0.72;

        const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.22, 6, 8), oliveScaleMat);
        shin.position.set(sign * 0.18, -0.2, 0.03);
        shin.rotation.z = sign * 0.12;

        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), darkScaleMat);
        foot.scale.set(1.15, 0.45, 1.45);
        foot.position.set(sign * 0.2, -0.31, 0.08);

        for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.09, 6), clawMat);
            claw.rotation.x = Math.PI / 2.2;
            claw.position.set(sign * 0.2 + c * 0.045, -0.32, 0.21);
            legGroup.add(claw);
        }

        legGroup.add(thigh, shin, foot);
        group.add(legGroup);
    });

    // Leher & Kepala Komodo + Lidah Bercabang
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.48, 0.86);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.38, 12), darkScaleMat);
    neck.rotation.x = Math.PI / 2.3;
    neck.position.set(0, 0.02, 0.12);

    const dewlap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), bellyMat);
    dewlap.scale.set(0.95, 0.85, 1.35);
    dewlap.position.set(0, -0.08, 0.18);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), darkScaleMat);
    cranium.scale.set(1.05, 0.78, 1.45);
    cranium.position.set(0, 0.07, 0.36);

    const upperSnout = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.34, 6, 10), oliveScaleMat);
    upperSnout.rotation.x = Math.PI / 2;
    upperSnout.scale.set(1.05, 1.0, 0.68);
    upperSnout.position.set(0, 0.06, 0.58);

    const lowerJaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.32, 6, 10), bellyMat);
    lowerJaw.rotation.x = Math.PI / 2;
    lowerJaw.scale.set(0.98, 1.0, 0.55);
    lowerJaw.position.set(0, -0.01, 0.55);

    [-0.14, 0.14].forEach((ex) => {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.11), darkScaleMat);
        brow.position.set(ex, 0.14, 0.42);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
        eye.position.set(ex * 1.05, 0.1, 0.42);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), pupilMat);
        pupil.position.set(ex * 1.15, 0.1, 0.43);

        const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), clawMat);
        nostril.position.set(ex * 0.45, 0.1, 0.76);
        headPivot.add(brow, eye, pupil, nostril);
    });

    // Lidah merah bercabang
    const tongueGroup = new THREE.Group();
    tongueGroup.position.set(0, 0.02, 0.75);
    const tongueBase = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.01, 0.18), tongueMat);
    tongueBase.position.z = 0.08;
    const forkL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, 0.09), tongueMat);
    forkL.position.set(-0.022, 0, 0.19);
    forkL.rotation.y = -0.35;
    const forkR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, 0.09), tongueMat);
    forkR.position.set(0.022, 0, 0.19);
    forkR.rotation.y = 0.35;
    tongueGroup.add(tongueBase, forkL, forkR);

    headPivot.add(neck, dewlap, cranium, upperSnout, lowerJaw, tongueGroup);

    // Ekor Panjang Melengkung Organik
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.34, -0.85);
    const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.04, 0),
        new THREE.Vector3(0.08, -0.04, -0.65),
        new THREE.Vector3(0.28, -0.1, -1.35),
        new THREE.Vector3(0.55, -0.12, -1.95)
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 18, 0.21, 10, false);
    const posAttr = tailGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
        const zVal = posAttr.getZ(i);
        const factor = Math.max(0.14, 1 - Math.abs(zVal) / 2.15);
        const centerPt = tailCurve.getPoint(Math.min(1, Math.abs(zVal) / 1.95));
        posAttr.setX(i, centerPt.x + (posAttr.getX(i) - centerPt.x) * factor);
        posAttr.setY(i, centerPt.y + (posAttr.getY(i) - centerPt.y) * factor);
    }
    tailGeo.computeVertexNormals();
    const tailMesh = new THREE.Mesh(tailGeo, darkScaleMat);
    tailMesh.castShadow = true;
    tailPivot.add(tailMesh);

    group.add(torso, belly, headPivot, tailPivot);
    group.scale.setScalar(1.15);
    group.position.set(x, 0, z);
    return { type: 'komodo', mesh: group, headPivot, tailPivot, tongueGroup, isDrinking, phase: isDrinking ? 1.2 : 0.2 };
}

/* ==================== IKAN LAUT DETAIL (MERCUSUAR & RAJA AMPAT) ==================== */

function createJumpingSeaFish(x, z, bodyColor = 0x0096c7, finColor = 0xffd166) {
    const group = new THREE.Group();
    const upperMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.25, metalness: 0.15 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const finMat = new THREE.MeshStandardMaterial({
        color: finColor,
        emissive: finColor,
        emissiveIntensity: 0.15,
        side: THREE.DoubleSide,
        roughness: 0.4
    });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    // Badan Ikan Hidrodinamis (kepala menghadap -Z)
    const bodyProfile = [
        new THREE.Vector2(0.01, -0.78),
        new THREE.Vector2(0.22, -0.58),
        new THREE.Vector2(0.34, -0.22),
        new THREE.Vector2(0.32, 0.15),
        new THREE.Vector2(0.2, 0.48),
        new THREE.Vector2(0.09, 0.72),
        new THREE.Vector2(0.01, 0.82)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile, 18), upperMat);
    body.rotation.x = Math.PI / 2;
    body.scale.set(0.68, 1.0, 1.05);

    const bellyStrip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), bellyMat);
    bellyStrip.scale.set(0.62, 0.55, 2.1);
    bellyStrip.position.set(0, -0.13, -0.05);

    // Mata & Lengkung Insang
    [-0.175, 0.175].forEach((ex) => {
        const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), eyeWhiteMat);
        eyeW.position.set(ex, 0.08, -0.45);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), pupilMat);
        pupil.position.set(ex * 1.12, 0.08, -0.46);

        const gill = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 6, 12, Math.PI * 0.85), finMat);
        gill.rotation.y = Math.PI / 2;
        gill.rotation.z = -Math.PI * 0.42;
        gill.position.set(ex * 1.12, 0.0, -0.26);

        group.add(eyeW, pupil, gill);
    });

    // Sirip Punggung Melengkung
    const dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(0, 0);
    dorsalShape.quadraticCurveTo(0.15, 0.38, 0.45, 0.34);
    dorsalShape.quadraticCurveTo(0.42, 0.12, 0.52, 0);
    const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.025, bevelEnabled: false });
    const dorsal = new THREE.Mesh(dorsalGeo, finMat);
    dorsal.rotation.y = Math.PI / 2;
    dorsal.position.set(-0.012, 0.28, 0.24);

    // Sirip Samping (Pektoral)
    const pecShape = new THREE.Shape();
    pecShape.moveTo(0, 0);
    pecShape.quadraticCurveTo(0.28, 0.06, 0.38, -0.14);
    pecShape.quadraticCurveTo(0.16, -0.18, 0, -0.08);
    const pecGeo = new THREE.ShapeGeometry(pecShape);

    const leftFin = new THREE.Mesh(pecGeo, finMat);
    leftFin.position.set(-0.2, -0.08, -0.2);
    leftFin.rotation.set(0.35, 0.55, 2.75);

    const rightFin = new THREE.Mesh(pecGeo, finMat);
    rightFin.position.set(0.2, -0.08, -0.2);
    rightFin.rotation.set(0.35, -0.55, -0.35);

    // Sirip Ekor Bercabang (Caudal Fin)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, 0.76);
    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0.06);
    tailShape.quadraticCurveTo(0.26, 0.36, 0.46, 0.42);
    tailShape.quadraticCurveTo(0.32, 0.1, 0.28, 0);
    tailShape.quadraticCurveTo(0.32, -0.1, 0.46, -0.42);
    tailShape.quadraticCurveTo(0.26, -0.36, 0, -0.06);
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.024, bevelEnabled: false });
    const tailMesh = new THREE.Mesh(tailGeo, finMat);
    tailMesh.rotation.y = -Math.PI / 2;
    tailMesh.position.x = 0.012;
    tailPivot.add(tailMesh);

    group.add(body, bellyStrip, dorsal, leftFin, rightFin, tailPivot);
    group.scale.setScalar(1.15);
    group.position.set(x, -0.5, z);
    return { type: 'jumpingFish', mesh: group, tailPivot, baseZ: z, phase: Math.random() * 5 };
}

/* ==================== NAGA, KAPAL & PERAHU ==================== */

function createCartoonDragonWingShape(isLeft) {
    const dir = isLeft ? -1 : 1;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(dir * 0.75, 0.85, dir * 1.65, 0.55);
    shape.quadraticCurveTo(dir * 1.25, 0.15, dir * 1.35, -0.2);
    shape.quadraticCurveTo(dir * 0.85, -0.05, dir * 0.75, -0.35);
    shape.quadraticCurveTo(dir * 0.35, -0.15, 0, -0.25);
    return shape;
}

function createSleepingDragonWithNest(x, z) {
    const nestGroup = new THREE.Group();
    nestGroup.position.set(x, 0, z);

    const nestBase = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.34, 10, 22),
        new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.9 })
    );
    nestBase.rotation.x = Math.PI / 2;
    nestBase.position.y = 0.25;

    const nestFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.5, 0.24, 18),
        new THREE.MeshStandardMaterial({ color: 0x8b5e34, roughness: 0.9 })
    );
    nestFloor.position.y = 0.12;
    nestGroup.add(nestBase, nestFloor);

    const eggMat = new THREE.MeshStandardMaterial({ color: 0xfefae0, emissive: 0xffd166, emissiveIntensity: 0.25 });
    [[-0.36, 0.62], [0, 0.76], [0.36, 0.62]].forEach(([ex, ez]) => {
        const egg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), eggMat);
        egg.scale.set(0.85, 1.28, 0.85);
        egg.position.set(ex, 0.36, ez);
        nestGroup.add(egg);
    });

    const dragon = new THREE.Group();
    dragon.position.set(0, 0.42, -0.22);

    const bodyPivot = new THREE.Group();
    dragon.add(bodyPivot);

    const scaleMat = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfcbf49, roughness: 0.55 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0xffbe0b, roughness: 0.4 });
    const wingMembraneMat = new THREE.MeshStandardMaterial({
        color: 0xf77f00,
        roughness: 0.45,
        side: THREE.DoubleSide
    });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), scaleMat);
    torso.scale.set(0.95, 0.82, 1.38);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), bellyMat);
    belly.scale.set(0.85, 0.65, 1.25);
    belly.position.y = -0.14;

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.45, 12), scaleMat);
    tail.rotation.x = -Math.PI / 2;
    tail.rotation.z = 0.55;
    tail.position.set(0.38, -0.05, -0.95);

    for (let s = 0; s < 6; s++) {
        const spine = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 6), spineMat);
        spine.position.set(s * 0.04, 0.46 - s * 0.04, 0.45 - s * 0.26);
        bodyPivot.add(spine);
    }

    bodyPivot.add(torso, belly, tail);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.26, 0.72);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.45, 12), scaleMat);
    neck.rotation.x = 0.45;
    neck.position.set(0, -0.08, -0.14);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), scaleMat);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.38), scaleMat);
    snout.position.set(0, -0.04, 0.28);

    [-0.13, 0.13].forEach((hx) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 8), spineMat);
        horn.rotation.x = -0.5;
        horn.position.set(hx, 0.28, -0.08);
        headGroup.add(horn);
    });

    const closedEyeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const closedEyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.14), closedEyeMat);
    closedEyeL.position.set(-0.24, 0.06, 0.1);
    const closedEyeR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.14), closedEyeMat);
    closedEyeR.position.set(0.24, 0.06, 0.1);

    const awakeEyeMat = new THREE.MeshStandardMaterial({
        color: 0xffea00,
        emissive: 0xff1e00,
        emissiveIntensity: 1.6
    });
    const awakeEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), awakeEyeMat);
    awakeEyeL.position.set(-0.24, 0.07, 0.1);
    awakeEyeL.visible = false;
    const awakeEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), awakeEyeMat);
    awakeEyeR.position.set(0.24, 0.07, 0.1);
    awakeEyeR.visible = false;

    const fireGroup = new THREE.Group();
    fireGroup.position.set(0, -0.04, 0.52);
    fireGroup.visible = false;

    const outerRedFlame = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 5.4, 16),
        new THREE.MeshBasicMaterial({ color: 0xe63946, transparent: true, opacity: 0.82 })
    );
    outerRedFlame.rotation.x = Math.PI / 2;
    outerRedFlame.position.z = 2.7;

    const innerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 4.0, 14),
        new THREE.MeshBasicMaterial({ color: 0xff5400, transparent: true, opacity: 0.9 })
    );
    innerFlame.rotation.x = Math.PI / 2;
    innerFlame.position.z = 2.0;

    fireGroup.add(outerRedFlame, innerFlame);
    headGroup.add(neck, skull, snout, closedEyeL, closedEyeR, awakeEyeL, awakeEyeR, fireGroup);
    bodyPivot.add(headGroup);

    const extrudeSettings = { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 };
    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.34, 0.25, 0.05);
    const leftWingMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(createCartoonDragonWingShape(true), extrudeSettings),
        wingMembraneMat
    );
    leftWingMesh.rotation.x = -0.35;
    leftWingPivot.add(leftWingMesh);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.34, 0.25, 0.05);
    const rightWingMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(createCartoonDragonWingShape(false), extrudeSettings),
        wingMembraneMat
    );
    rightWingMesh.rotation.x = -0.35;
    rightWingPivot.add(rightWingMesh);

    bodyPivot.add(leftWingPivot, rightWingPivot);
    nestGroup.add(dragon);

    const zzzGroup = new THREE.Group();
    zzzGroup.position.set(-0.45, 1.05, 0.45);
    const zMat = new THREE.MeshBasicMaterial({ color: 0x90e0ef, transparent: true, opacity: 0.85 });
    const z1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), zMat);
    const z2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), zMat);
    z2.position.set(0.15, 0.3, 0);
    const z3 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), zMat);
    z3.position.set(0.32, 0.65, 0);
    zzzGroup.add(z1, z2, z3);
    nestGroup.add(zzzGroup);

    return {
        type: 'sleepingDragon',
        mesh: nestGroup,
        dragon,
        bodyPivot,
        headGroup,
        leftWing: leftWingPivot,
        rightWing: rightWingPivot,
        closedEyeL,
        closedEyeR,
        awakeEyeL,
        awakeEyeR,
        fireGroup,
        zzzGroup,
        nestWorldPos: new THREE.Vector3(x, 0, z)
    };
}

function createAdventureShip() {
    const ship = new THREE.Group();
    const hullWood = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7 });
    const trimGold = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.4 });
    const deckWood = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.8 });
    const sailCloth = new THREE.MeshStandardMaterial({ color: 0xfefae0, side: THREE.DoubleSide, roughness: 0.6 });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 4.6), hullWood);
    hull.position.y = 0.2;

    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.1, 4), hullWood);
    bow.rotation.x = -Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.position.set(0, 0.25, -3.1);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 4.3), deckWood);
    deck.position.y = 0.68;

    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 4.4), trimGold);
    railL.position.set(-1.2, 0.92, 0);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 4.4), trimGold);
    railR.position.set(1.2, 0.92, 0);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 3.8, 10), hullWood);
    mast.position.set(0, 2.4, -1.35);

    const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.1), sailCloth);
    sail.position.set(0, 2.75, -1.42);

    const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.25, 0.75, 4),
        new THREE.MeshStandardMaterial({ color: 0xe63946 })
    );
    flag.rotation.z = -Math.PI / 2;
    flag.position.set(0.35, 4.2, -1.35);

    ship.add(hull, bow, deck, railL, railR, mast, sail, flag);
    return ship;
}

function createNusantaraSailboat() {
    const boat = new THREE.Group();
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.75 });
    const lightWood = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.7 });
    const accentRed = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.5 });
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xfefae0, side: THREE.DoubleSide, roughness: 0.55 });

    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.55, 4.4, 12), darkWood);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.15, 1.0, 0.65);
    hull.position.y = 0.25;

    const prowFront = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.35, 8), accentRed);
    prowFront.rotation.x = Math.PI / 2.3;
    prowFront.position.set(0, 0.45, 2.45);

    const prowBack = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 8), accentRed);
    prowBack.rotation.x = -Math.PI / 2.3;
    prowBack.position.set(0, 0.45, -2.4);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 3.8), lightWood);
    deck.position.y = 0.52;

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.55, 1.25), lightWood);
    cabin.position.set(0, 0.82, -0.75);
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 1.4), accentRed);
    cabinRoof.position.set(0, 1.12, -0.75);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.8, 8), darkWood);
    mast.position.set(0, 2.2, 0.55);

    const mainSail = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.3), sailMat);
    mainSail.rotation.y = Math.PI / 2;
    mainSail.position.set(0.05, 2.4, 0.45);

    const frontSail = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.1, 3), sailMat);
    frontSail.rotation.y = Math.PI / 2;
    frontSail.position.set(0, 1.9, 1.45);

    boat.add(hull, prowFront, prowBack, deck, cabin, cabinRoof, mast, mainSail, frontSail);
    return boat;
}

/* ==================== PEMBANGUN DUNIA FANTASY ==================== */

export function buildFantasyWorld(scene) {
    const animatedEntities = [];
    const obstacles = [];
    const solidColliders = [];

    [
        [-12, 14, -4, 1.2], [13, 15, -18, 1.35], [-14, 13.5, -36, 1.15],
        [12, 15.5, -56, 1.4], [-13, 14, -112, 1.3], [14, 15, -132, 1.45]
    ].forEach(([cx, cy, cz, cs]) => {
        const c = createFluffyCloud(cx, cy, cz, cs);
        scene.add(c.mesh);
        animatedEntities.push(c);
    });

    [
        createOrganicFlyingBird(-5, 6.2, -6, 0x3a86ff, 0xfefae0),
        createOrganicFlyingBird(5.5, 7.0, -20, 0xff70a6, 0xffffff),
        createOrganicFlyingBird(-4.5, 5.5, -48, 0x4cc9f0, 0xffffff),
        createOrganicFlyingBird(5.2, 6.2, -58, 0xffbe0b, 0xfefae0),
        createOrganicFlyingBird(-5, 7.2, -122, 0xffffff, 0x90e0ef),
        createOrganicFlyingBird(5, 8.0, -136, 0xffffff, 0xffd166)
    ].forEach(b => {
        scene.add(b.mesh);
        animatedEntities.push(b);
    });

    // 1. WILAYAH 1: HUTAN AJAIB
    scene.add(createGroundSegment(-11, 46, 0x38b000));
    scene.add(createSteppingPath(8, -29, 0xf8fafc));

    const variedTreeCoords = [
        [-7.5, 7, 1.35], [7.8, 6.5, 1.25], [-11.2, 4, 1.5], [11.2, 3.5, 1.45],
        [-6.5, 1, 0.95], [6.8, 0.5, 0.95], [-7.2, -4, 1.45], [7.6, -5, 1.35],
        [-7.4, -9.5, 1.55], [7.2, -11, 0.95], [-7.4, -16, 1.35], [6.6, -19.5, 1.55],
        [-6.6, -21, 0.9], [-7.0, -27, 1.3], [7.4, -27.5, 1.25]
    ];
    const treePalette = [0x2ec4b6, 0x52b788, 0x40916c, 0x70e000];
    variedTreeCoords.forEach(([x, z, s], i) => {
        scene.add(createStylizedTree(x, z, s, treePalette[i % treePalette.length]));
        solidColliders.push({ x, z, radius: 0.55 * s });
    });

    const naturalBushes = [
        [-4.5, 6.5, 1.15], [4.6, 6.0, 0.8], [-4.2, 1.5, 0.75], [4.4, 1.0, 1.1],
        [-4.4, -5.5, 1.1], [4.5, -6.5, 1.25], [-4.8, -12.8, 1.1], [4.4, -13.0, 0.75],
        [-4.3, -18.0, 1.15], [4.5, -18.5, 1.25], [4.2, -21.5, 0.95], [-4.4, -26.5, 0.8], [4.5, -27.5, 0.85]
    ];
    const flowerPalette = [0xffbe0b, 0xff4d6d, 0xff70a6, 0x4cc9f0, 0xffffff];
    naturalBushes.forEach(([x, z, sc], i) => {
        scene.add(createFlowerBush(x, z, sc, i % 2 === 0 ? 0x38b000 : 0x2b9348, flowerPalette[i % flowerPalette.length]));
        solidColliders.push({ x, z, radius: 0.72 * sc });
    });

    // Tupai duduk jelas di atas tunggul kayu (bebas dari batang pohon/semak)
    const squirrelX = -4.2;
    const squirrelZ = -9.5;
    scene.add(createTreeStumpPedestal(squirrelX, squirrelZ, 1.0));
    solidColliders.push({ x: squirrelX, z: squirrelZ, radius: 0.7 });

    const squirrelNut = createSquirrelEatingNut(squirrelX, 0.58, squirrelZ);
    scene.add(squirrelNut.mesh);
    animatedEntities.push(squirrelNut);

    const brownRabbit = createBrownRabbitWithFaceAndLegs(4.8, -19.5);
    scene.add(brownRabbit.mesh);
    animatedEntities.push(brownRabbit);

    [[-2.2, -5, 0xffd166, 0xff4d6d], [2.4, -15, 0x4cc9f0, 0xffbe0b], [-1.6, -24, 0xff70a6, 0x7209b7]].forEach(([bx, bz, c1, c2]) => {
        const bf = createPrettyButterfly(bx, bz, c1, c2);
        scene.add(bf.mesh);
        animatedEntities.push(bf);
    });

    for (let i = 0; i < 60; i++) {
        const pColor = flowerPalette[i % flowerPalette.length];
        const groundFlower = createFivePetalFlower(pColor, 0.9 + Math.random() * 0.45);
        groundFlower.position.set((Math.random() - 0.5) * 20, 0.03, 9 - Math.random() * 39);
        groundFlower.rotation.y = Math.random() * Math.PI * 2;
        scene.add(groundFlower);
    }

    for (let i = 0; i < 24; i++) {
        const pColor = flowerPalette[i % flowerPalette.length];
        const fallingFlower = createFivePetalFlower(pColor, 1.0);
        const fx = (Math.random() - 0.5) * 18;
        const fy = 0.6 + Math.random() * 4.5;
        const fz = 8 - Math.random() * 38;
        fallingFlower.position.set(fx, fy, fz);
        scene.add(fallingFlower);
        animatedEntities.push({
            type: 'fallingPetal',
            mesh: fallingFlower,
            baseX: fx,
            speedY: 0.45 + Math.random() * 0.35,
            phase: Math.random() * Math.PI * 2
        });
    }

    const whiteDotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    [[-3.8, -2], [4.1, -6], [-4.0, -17], [3.9, -23]].forEach(([x, z]) => {
        const mush = new THREE.Group();
        const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.22, 0.65, 10),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc })
        );
        stem.position.y = 0.32;
        const cap = new THREE.Mesh(
            new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xc9184a, emissiveIntensity: 0.55 })
        );
        cap.position.y = 0.58;
        mush.add(stem, cap);

        [
            [0, 1.12, 0], [0.34, 0.94, 0.2], [-0.34, 0.94, 0.2],
            [0.22, 0.92, -0.32], [-0.22, 0.92, -0.32], [0.0, 0.9, 0.42]
        ].forEach(([dx, dy, dz]) => {
            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), whiteDotMat);
            dot.position.set(dx, dy, dz);
            mush.add(dot);
        });

        mush.position.set(x, 0, z);
        scene.add(mush);
        solidColliders.push({ x, z, radius: 0.55 });
    });

    const log1 = createFallenLogObstacle(0, -4.0, 5.2);
    const log2 = createFallenLogObstacle(0, -17.5, 5.2);
    scene.add(log1.mesh, log2.mesh);
    obstacles.push(log1, log2);

    // 2. WILAYAH 2: JEMBATAN BERKABUT
    scene.add(createGroundSegment(-38, 8, 0x52b788));
    scene.add(createGroundSegment(-66, 8, 0x52b788));

    const chasmWater = new THREE.Mesh(
        new THREE.BoxGeometry(60, 1, 24),
        new THREE.MeshStandardMaterial({ color: 0x0096c7, emissive: 0x023e8a, emissiveIntensity: 0.45 })
    );
    chasmWater.position.set(0, -6.5, -52);
    scene.add(chasmWater);

    for (let i = 0; i < 20; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const xOffset = side * (5.6 + (i % 4) * 2.4);
        const zPos = -41.5 - Math.floor(i / 2) * 2.1;
        const denseMist = new THREE.Mesh(
            new THREE.SphereGeometry(3.4 + (i % 3) * 0.6, 12, 12),
            new THREE.MeshStandardMaterial({ color: 0xe0fbfc, transparent: true, opacity: 0.65, depthWrite: false })
        );
        denseMist.scale.set(1.7, 0.75, 1.5);
        denseMist.position.set(xOffset, -0.6 + (i % 3) * 0.8, zPos);
        scene.add(denseMist);
        animatedEntities.push({ type: 'mistCloud', mesh: denseMist, baseX: xOffset, amp: 0.75, phase: i * 0.6 });
    }

    const bridgeGroup = new THREE.Group();
    const plankMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.8 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x582f0e, roughness: 0.9 });
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 1.1 });

    for (let z = -42; z >= -62; z -= 1.2) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 1.02), plankMat);
        plank.position.set(0, -0.05, z);
        plank.receiveShadow = true;
        bridgeGroup.add(plank);
    }
    for (let z = -42; z >= -62; z -= 4) {
        [-3.4, 3.4].forEach((px) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 8), postMat);
            post.position.set(px, 0.7, z);
            const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lanternMat);
            lamp.position.set(px, 1.52, z);
            bridgeGroup.add(post, lamp);
        });
    }
    scene.add(bridgeGroup);
    scene.add(createRock(-9.2, -46, 3.0, 0x475569));
    scene.add(createRock(9.5, -56, 3.2, 0x475569));

    // 3. WILAYAH 3: GUA NAGA
    scene.add(createGroundSegment(-88, 36, 0x312e59));
    scene.add(createSteppingPath(-72, -101, 0x94a3b8));

    const caveTunnel = new THREE.Mesh(
        new THREE.CylinderGeometry(8.8, 9.5, 32, 18, 1, true, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x2b284d, roughness: 0.9, side: THREE.DoubleSide })
    );
    caveTunnel.rotation.z = Math.PI / 2;
    caveTunnel.rotation.y = Math.PI / 2;
    caveTunnel.position.set(0, -0.2, -87);
    scene.add(caveTunnel);

    const stalactiteMat = new THREE.MeshStandardMaterial({ color: 0x4a4578, roughness: 0.85 });
    for (let z = -72; z >= -102; z -= 3.5) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(8.4, 0.85, 7, 16, Math.PI), stalactiteMat);
        rib.position.set(0, -0.2, z);
        scene.add(rib);
    }

    [[-6.2, -76], [6.2, -80], [-6.5, -86], [-6.2, -96], [6.2, -98]].forEach(([x, z], i) => {
        const giantCrystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(1.2, 0),
            new THREE.MeshStandardMaterial({
                color: i % 2 === 0 ? 0xe0aaff : 0x4cc9f0,
                emissive: i % 2 === 0 ? 0x9d4edd : 0x0096c7,
                emissiveIntensity: 0.9
            })
        );
        giantCrystal.position.set(x, 1.1, z);
        giantCrystal.scale.set(0.8, 1.85, 0.8);
        scene.add(giantCrystal);
        solidColliders.push({ x, z, radius: 0.9 });
    });

    const dragonNestEntity = createSleepingDragonWithNest(3.5, -88);
    scene.add(dragonNestEntity.mesh);
    animatedEntities.push(dragonNestEntity);
    solidColliders.push({ x: 3.5, z: -88, radius: 1.35 });

    // 4. WILAYAH 4: MERCUSUAR CAHAYA
    const harborDock = new THREE.Mesh(
        new THREE.BoxGeometry(7.4, 1.6, 7.6),
        new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.85 })
    );
    harborDock.position.set(0, -0.8, -109.4);
    scene.add(harborDock);

    const ocean = new THREE.Mesh(
        new THREE.BoxGeometry(120, 1.5, 52),
        new THREE.MeshStandardMaterial({ color: 0x00b4d8, emissive: 0x0077b6, emissiveIntensity: 0.3, roughness: 0.2 })
    );
    ocean.position.set(0, -1.2, -138);
    scene.add(ocean);

    const fish1 = createJumpingSeaFish(-6.2, -122, 0x0096c7, 0xffd166);
    const fish2 = createJumpingSeaFish(6.5, -127, 0xf77f00, 0xfefae0);
    scene.add(fish1.mesh, fish2.mesh);
    animatedEntities.push(fish1, fish2);

    const playerShip = createAdventureShip();
    playerShip.position.set(0, -0.25, -115.2);
    scene.add(playerShip);

    const lighthouseIsland = new THREE.Mesh(
        new THREE.CylinderGeometry(7.2, 9.5, 2.4, 18),
        new THREE.MeshStandardMaterial({ color: 0x38b000, roughness: 0.8 })
    );
    lighthouseIsland.position.set(0, -0.2, -144.5);
    scene.add(lighthouseIsland);

    const lighthouse = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 1.4, 18), new THREE.MeshStandardMaterial({ color: 0x475569 }));
    plinth.position.y = 0.7;
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 5.2, 18), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    tier1.position.y = 4.0;
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.6, 5.2, 18), new THREE.MeshStandardMaterial({ color: 0xe63946 }));
    tier2.position.y = 9.2;
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.1, 4.8, 18), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    tier3.position.y = 14.2;
    const galleryDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.1, 0.45, 18), new THREE.MeshStandardMaterial({ color: 0xffb703 }));
    galleryDeck.position.y = 16.8;
    const lanternGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(1.35, 1.35, 2.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 1.5 })
    );
    lanternGlass.position.y = 18.1;
    const domeCap = new THREE.Mesh(new THREE.ConeGeometry(1.65, 2.2, 18), new THREE.MeshStandardMaterial({ color: 0xd62828 }));
    domeCap.position.y = 20.3;

    const beamPivot = new THREE.Group();
    beamPivot.position.y = 18.1;
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const beam1 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 22, 16, 1, true), beamMat);
    beam1.rotation.z = Math.PI / 2;
    beam1.position.x = 11;
    const beam2 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 22, 16, 1, true), beamMat);
    beam2.rotation.z = -Math.PI / 2;
    beam2.position.x = -11;
    beamPivot.add(beam1, beam2);

    lighthouse.add(plinth, tier1, tier2, tier3, galleryDeck, lanternGlass, domeCap, beamPivot);
    lighthouse.position.set(0, 0.8, -144.5);
    scene.add(lighthouse);
    animatedEntities.push({ type: 'lighthouseBeam', mesh: beamPivot });

    return { animatedEntities, playerShip, obstacles, dragonNestEntity, solidColliders };
}

/* ==================== PEMBANGUN DUNIA NUSANTARA ==================== */

export function buildNusantaraWorld(scene) {
    const animatedEntities = [];
    const obstacles = [];
    const solidColliders = [];

    [
        [-11, 14, -6, 1.2], [12, 15, -22, 1.3], [-13, 14, -46, 1.25],
        [13, 15, -82, 1.35], [-12, 14, -120, 1.3]
    ].forEach(([cx, cy, cz, cs]) => {
        const c = createFluffyCloud(cx, cy, cz, cs);
        scene.add(c.mesh);
        animatedEntities.push(c);
    });

    [
        createOrganicFlyingBird(-4.5, 6.2, -10, 0xffb703, 0xfefae0),
        createOrganicFlyingBird(4.8, 7.0, -24, 0xfb8500, 0xffffff),
        createOrganicFlyingBird(-3.5, 8.2, -50, 0x8d5b4c, 0xfefae0),
        createOrganicFlyingBird(5.0, 7.5, -88, 0x00b4d8, 0xffffff)
    ].forEach(b => {
        scene.add(b.mesh);
        animatedEntities.push(b);
    });

    // 1. WILAYAH 1: HUTAN KALIMANTAN
    scene.add(createGroundSegment(-11, 46, 0x2d6a4f));
    scene.add(createSteppingPath(8, -29, 0xe9c46a));

    [
        [-7.5, 6, 1.45], [7.8, 5.5, 1.15], [-11.0, 2, 1.55], [11.2, 1.5, 1.5],
        [-7.2, -3, 1.1], [7.6, -4, 1.45], [-11.2, -10, 1.55], [11.0, -11, 1.2],
        [-7.5, -16, 1.45], [7.8, -17, 1.5], [-7.2, -27, 1.2], [7.4, -27.5, 1.35]
    ].forEach(([x, z, s], i) => {
        scene.add(createStylizedTree(x, z, s, i % 2 === 0 ? 0x40916c : 0x52b788, true));
        solidColliders.push({ x, z, radius: 0.55 * s });
    });

    scene.add(createBananaTreeWithFruits(-5.4, -6.5, 1.15));
    scene.add(createBananaTreeWithFruits(5.6, -20.5, 1.15));
    solidColliders.push({ x: -5.4, z: -6.5, radius: 0.55 }, { x: 5.6, z: -20.5, radius: 0.55 });

    const monkey = createMonkeyEatingBanana(-4.2, -6.2);
    scene.add(monkey.mesh);
    animatedEntities.push(monkey);

    [
        [-4.5, 5.5, 1.15], [4.6, 5.0, 0.85], [-5.8, 2.0, 1.2], [5.6, 1.5, 0.9],
        [-4.4, -1.5, 0.8], [4.5, -2.5, 1.2], [-5.6, -10.5, 1.15], [5.5, -11.5, 0.85],
        [-4.5, -14.5, 1.2], [4.6, -15.5, 1.1], [-5.5, -24.0, 1.15], [5.4, -25.0, 0.9]
    ].forEach(([x, z, sc], i) => {
        scene.add(createFlowerBush(x, z, sc, i % 2 === 0 ? 0x2b9348 : 0x55a630, i % 2 === 0 ? 0xff9f1c : 0xffd166));
        solidColliders.push({ x, z, radius: 0.72 * sc });
    });

    [
        [-3.6, 4.5, 0xffbe0b, 0xff006e],
        [3.8, -2.0, 0x4cc9f0, 0xf72585],
        [-3.8, -14.0, 0xff70a6, 0xffd166],
        [3.9, -24.5, 0x80ed99, 0x3a86ff]
    ].forEach(([bx, bz, c1, c2]) => {
        const bf = createPrettyButterfly(bx, bz, c1, c2);
        scene.add(bf.mesh);
        animatedEntities.push(bf);
    });

    // 2. WILAYAH 2: PEGUNUNGAN JAWA
    scene.add(createGroundSegment(-52, 36, 0x588157));
    scene.add(createSteppingPath(-36, -65, 0xcbd5e1));

    const volcano = new THREE.Mesh(
        new THREE.ConeGeometry(12, 18, 24),
        new THREE.MeshStandardMaterial({ color: 0x4a5759, roughness: 0.88 })
    );
    volcano.position.set(14.5, 8.5, -53);
    scene.add(volcano);
    solidColliders.push({ x: 14.5, z: -53, radius: 10.5 });

    for (let m = 0; m < 5; m++) {
        const peakMist = new THREE.Mesh(
            new THREE.SphereGeometry(3.2 + m * 0.4, 12, 10),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.24, depthWrite: false })
        );
        peakMist.scale.set(1.8, 0.35, 1.4);
        peakMist.position.set(11.5 + (m % 2) * 3.0, 12.5 + m * 1.3, -53 + (m - 2) * 1.4);
        scene.add(peakMist);
        animatedEntities.push({ type: 'mistCloud', mesh: peakMist, baseX: peakMist.position.x, amp: 1.1, phase: m * 0.8 });
    }

    [
        [-6.5, -39, 1.5], [6.2, -41, 1.4], [-7.8, -45, 2.0], [5.8, -47, 1.6],
        [-6.2, -51, 1.7], [5.5, -54, 1.8], [-7.5, -58, 2.1], [6.4, -61, 1.5]
    ].forEach(([rx, rz, rs]) => {
        scene.add(createRock(rx, rz, rs, 0x6c757d));
        solidColliders.push({ x: rx, z: rz, radius: 0.85 * rs });
    });

    [
        [-4.5, -38, 1.0], [4.6, -39, 1.1], [-5.2, -43, 1.15], [4.4, -44, 0.9],
        [-4.8, -49, 1.1], [4.5, -51, 1.0], [-5.0, -56, 1.2], [4.8, -59, 1.05]
    ].forEach(([bx, bz, bs], i) => {
        scene.add(createFlowerBush(bx, bz, bs, 0x3a5a40, i % 2 === 0 ? 0xf8fafc : 0xffd166));
        solidColliders.push({ x: bx, z: bz, radius: 0.72 * bs });
    });

    // 3. WILAYAH 3: PULAU KOMODO
    scene.add(createGroundSegment(-88, 36, 0xd4a373));
    scene.add(createSteppingPath(-73, -101, 0xfefae0));

    const lakeX = -5.6;
    const lakeZ = -86;
    const lakeWater = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.6, 0.14, 24),
        new THREE.MeshStandardMaterial({ color: 0x00b4d8, emissive: 0x0077b6, emissiveIntensity: 0.3, roughness: 0.15 })
    );
    lakeWater.position.set(lakeX, 0.04, lakeZ);
    scene.add(lakeWater);
    solidColliders.push({ x: lakeX, z: lakeZ, radius: 2.4 });

    for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI * 2) / 12;
        if (ang > -0.3 && ang < 0.7) continue;
        const ex = lakeX + Math.cos(ang) * 2.65;
        const ez = lakeZ + Math.sin(ang) * 2.65;
        if (i % 2 === 0) {
            scene.add(createRock(ex, ez, 0.52, 0x7f7f7f));
        } else {
            scene.add(createFlowerBush(ex, ez, 0.45, 0x55a630, 0xffd166));
        }
    }

    const komodoIdle = createDetailedKomodo(5.2, -92, false);
    komodoIdle.mesh.rotation.y = -0.85;
    scene.add(komodoIdle.mesh);
    animatedEntities.push(komodoIdle);
    solidColliders.push({ x: 5.2, z: -92, radius: 1.05 });

    const komodoDrinking = createDetailedKomodo(-2.4, -85.2, true);
    komodoDrinking.mesh.rotation.y = -Math.PI / 2.1;
    scene.add(komodoDrinking.mesh);
    animatedEntities.push(komodoDrinking);
    solidColliders.push({ x: -2.4, z: -85.2, radius: 1.05 });

    [
        [-8.2, -75, 1.2], [7.8, -76, 1.3], [-9.2, -81, 1.35], [8.5, -83, 1.25],
        [-8.8, -93, 1.3], [8.2, -95, 1.35], [-7.5, -99, 1.15], [7.5, -99, 1.2]
    ].forEach(([x, z, s]) => {
        scene.add(createStylizedTree(x, z, s, 0x6a994e, true));
        solidColliders.push({ x, z, radius: 0.55 * s });
    });

    [
        [-4.8, -75, 1.0], [4.8, -78, 1.15], [5.8, -86, 1.2],
        [-4.6, -93, 1.1], [4.2, -95, 1.15], [-5.2, -98, 0.95]
    ].forEach(([x, z, sc]) => {
        scene.add(createFlowerBush(x, z, sc, 0x80b918, 0xf77f00));
        solidColliders.push({ x, z, radius: 0.72 * sc });
    });

    // 4. WILAYAH 4: RAJA AMPAT
    const ocean = new THREE.Mesh(
        new THREE.BoxGeometry(120, 1.2, 62),
        new THREE.MeshStandardMaterial({ color: 0x00b4d8, emissive: 0x0077b6, emissiveIntensity: 0.25, roughness: 0.18 })
    );
    ocean.position.set(0, -1.25, -132);
    scene.add(ocean);

    const boardwalkGroup = new THREE.Group();
    const plankWood1 = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.78 });
    const plankWood2 = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.82 });
    const railPostMat = new THREE.MeshStandardMaterial({ color: 0x582f0e, roughness: 0.85 });
    const railBeamMat = new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.65 });

    let plankIndex = 0;
    for (let z = -106.2; z >= -143.0; z -= 0.72) {
        const plank = new THREE.Mesh(
            new THREE.BoxGeometry(6.4, 0.22, 0.56),
            plankIndex % 2 === 0 ? plankWood1 : plankWood2
        );
        plank.position.set(0, -0.05, z);
        plank.receiveShadow = true;
        boardwalkGroup.add(plank);
        plankIndex++;
    }

    [-3.1, 3.1].forEach((rx) => {
        for (let z = -106.5; z >= -142.5; z -= 3.6) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.45, 8), railPostMat);
            post.position.set(rx, 0.55, z);
            boardwalkGroup.add(post);
        }
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 37.0), railBeamMat);
        topRail.position.set(rx, 1.05, -124.5);
        boardwalkGroup.add(topRail);
    });
    scene.add(boardwalkGroup);

    const karstCliffMat = new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.92, flatShading: true });
    const karstGrassMat = new THREE.MeshStandardMaterial({ color: 0x38b000, roughness: 0.75 });
    const karstTopGrassMat = new THREE.MeshStandardMaterial({ color: 0x70e000, roughness: 0.65 });

    [
        [-11.5, -116, 3.4], [12.0, -121, 4.0], [-13.0, -131, 4.5],
        [11.5, -136, 3.7], [-7.5, -146, 3.6], [7.5, -146, 3.6]
    ].forEach(([kx, kz, kr]) => {
        const karstIsland = new THREE.Group();
        const baseCliff = new THREE.Mesh(new THREE.DodecahedronGeometry(kr, 1), karstCliffMat);
        baseCliff.scale.set(1.1, 1.35, 1.0);
        baseCliff.position.y = kr * 0.55;

        const grassCap1 = new THREE.Mesh(new THREE.DodecahedronGeometry(kr * 0.88, 1), karstGrassMat);
        grassCap1.scale.set(1.05, 0.65, 1.0);
        grassCap1.position.y = kr * 1.15;

        const grassCap2 = new THREE.Mesh(new THREE.DodecahedronGeometry(kr * 0.58, 1), karstTopGrassMat);
        grassCap2.position.y = kr * 1.55;

        karstIsland.add(baseCliff, grassCap1, grassCap2);
        karstIsland.position.set(kx, -0.4, kz);
        scene.add(karstIsland);
    });

    const boat = createNusantaraSailboat();
    boat.position.set(7.2, -0.45, -124);
    boat.rotation.y = 0.35;
    scene.add(boat);
    animatedEntities.push({ type: 'boat', mesh: boat, baseY: -0.45 });

    const rFish1 = createJumpingSeaFish(-6.8, -124, 0x00b4d8, 0xffbe0b);
    const rFish2 = createJumpingSeaFish(6.2, -132, 0xff595e, 0xfefae0);
    scene.add(rFish1.mesh, rFish2.mesh);
    animatedEntities.push(rFish1, rFish2);

    return { animatedEntities, playerShip: null, obstacles, dragonNestEntity: null, solidColliders };
}

/* ==================== OBJEK INTERAKTIF & SEMUA PORTAL TRANSPARAN ==================== */

export function createModeInteractables(scene, modeData, solidColliders = []) {
    const interactables = [];

    // Tema warna portal transparan untuk Wilayah 1, 2, 3, dan 4
    const portalThemes = [
        { outer: 0x2ec4b6, inner: 0x70e000, vortex: 0x52b788, crystal: 0xffd166, pillar: 0x1b4332 },
        { outer: 0x38bdf8, inner: 0x90e0ef, vortex: 0x00b4d8, crystal: 0xfef08a, pillar: 0x1e3a8a },
        { outer: 0xc084fc, inner: 0xf472b6, vortex: 0x9d4edd, crystal: 0xffbe0b, pillar: 0x3b0764 },
        { outer: 0xffd166, inner: 0x00f5d4, vortex: 0x48cae4, crystal: 0xffffff, pillar: 0x005f73 }
    ];

    modeData.regions.forEach((region, idx) => {
        const theme = portalThemes[idx % portalThemes.length];
        const isFinalPortal = (idx === 3);

        const gateGroup = new THREE.Group();

        // 1. Cincin Utama Portal (gaya transparan seperti portal akhir, disesuaikan tiap wilayah)
        const outerRadius = isFinalPortal ? 2.85 : 2.65;
        const innerRadius = isFinalPortal ? 2.38 : 2.22;

        const outerRing = new THREE.Mesh(
            new THREE.TorusGeometry(outerRadius, 0.2, 14, 36),
            new THREE.MeshStandardMaterial({
                color: theme.outer,
                emissive: theme.outer,
                emissiveIntensity: 0.75,
                roughness: 0.3
            })
        );
        outerRing.position.set(0, 2.85, 0);

        const innerRing = new THREE.Mesh(
            new THREE.TorusGeometry(innerRadius, 0.11, 12, 32),
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: theme.inner,
                emissiveIntensity: 1.15
            })
        );
        innerRing.position.set(0, 2.85, 0);

        // Bidang Portal Transparan Bercahaya
        const doorMesh = new THREE.Mesh(
            new THREE.CircleGeometry(innerRadius + 0.04, 32),
            new THREE.MeshBasicMaterial({
                color: theme.vortex,
                transparent: true,
                opacity: 0.36,
                side: THREE.DoubleSide
            })
        );
        doorMesh.position.set(0, 2.85, 0);

        // Cincin Energi Berputar di Dalam Portal Transparan
        const energySwirl = new THREE.Mesh(
            new THREE.RingGeometry(innerRadius * 0.45, innerRadius * 0.72, 24),
            new THREE.MeshBasicMaterial({
                color: theme.inner,
                transparent: true,
                opacity: 0.28,
                side: THREE.DoubleSide
            })
        );
        energySwirl.position.set(0, 2.85, 0.03);

        // Kristal Mahkota di Puncak Portal
        const topCrown = new THREE.Mesh(
            new THREE.OctahedronGeometry(isFinalPortal ? 0.55 : 0.46, 0),
            new THREE.MeshStandardMaterial({
                color: theme.crystal,
                emissive: theme.crystal,
                emissiveIntensity: 0.95
            })
        );
        topCrown.scale.set(0.85, 1.4, 0.85);
        topCrown.position.set(0, 2.85 + outerRadius + 0.52, 0);

        gateGroup.add(outerRing, innerRing, doorMesh, energySwirl, topCrown);

        // Pilar Samping Bercahaya untuk Portal Wilayah 1–3 (agar selaras & membingkai jalan)
        if (!isFinalPortal) {
            const pillarMat = new THREE.MeshStandardMaterial({ color: theme.pillar, roughness: 0.6 });
            const gemMat = new THREE.MeshStandardMaterial({
                color: theme.crystal,
                emissive: theme.inner,
                emissiveIntensity: 0.9
            });

            [-3.25, 3.25].forEach((px) => {
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.7, 10), pillarMat);
                base.position.set(px, 0.35, 0);
                const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 3.6, 10), pillarMat);
                shaft.position.set(px, 2.5, 0);
                const floatingGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), gemMat);
                floatingGem.scale.set(0.8, 1.35, 0.8);
                floatingGem.position.set(px, 4.85, 0);
                gateGroup.add(base, shaft, floatingGem);
            });
        }

        gateGroup.position.set(0, 0, region.gateZ);
        scene.add(gateGroup);

        interactables.push({
            type: 'gate',
            id: `gate-${region.id}`,
            regionIndex: idx,
            hasSideWalls: !isFinalPortal,
            isTransparentPortal: true,
            label: `Tekan [F] untuk Membuka ${region.gateName}`,
            position: new THREE.Vector3(0, 0, region.gateZ),
            radius: 4.5,
            solved: false,
            mesh: gateGroup,
            doorMesh,
            energySwirl,
            topCrown,
            data: region
        });

        // Papan petunjuk / peringatan solid
        const signZ = (region.id === 2) ? -37.5 : (region.id === 4 ? -108.5 : region.zStart - 10);
        const signX = (region.id === 2) ? -2.6 : -2.2;
        const isWarningSign = (region.id === 2 || (modeData.id === 'fantasy' && region.id === 3));

        const signGroup = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.65, 8), new THREE.MeshStandardMaterial({ color: 0x582f0e }));
        post.position.y = 0.82;
        const board = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.18, 0.18), new THREE.MeshStandardMaterial({ color: 0x7f4f24 }));
        board.position.y = 1.72;
        const roofCap = new THREE.Mesh(
            new THREE.BoxGeometry(2.05, 0.16, 0.34),
            new THREE.MeshStandardMaterial({ color: isWarningSign ? 0xd62828 : 0x0077b6 })
        );
        roofCap.position.y = 2.36;
        const signFace = new THREE.Mesh(
            new THREE.PlaneGeometry(1.76, 1.1),
            new THREE.MeshBasicMaterial({ map: createSignboardTexture(region.signboard.title, isWarningSign) })
        );
        signFace.position.set(0, 1.72, 0.1);

        signGroup.add(post, board, roofCap, signFace);
        signGroup.position.set(signX, 0, signZ);
        signGroup.rotation.y = 0.25;
        scene.add(signGroup);
        solidColliders.push({ x: signX, z: signZ, radius: 0.95 });

        interactables.push({
            type: 'signboard',
            id: `sign-${region.id}`,
            label: `Tekan [F] untuk Membaca ${region.signboard.title}`,
            position: new THREE.Vector3(signX, 0, signZ),
            radius: 3.3,
            mesh: signGroup,
            data: region.signboard
        });

        // Artefak Misterius
        const isDragonNestRelic = (modeData.id === 'fantasy' && region.id === 3);
        const isFantasySeaZone = (modeData.id === 'fantasy' && region.id === 4);
        const isNusantaraSeaZone = (modeData.id === 'nusantara' && region.id === 4);

        const mysteryZ = isFantasySeaZone ? -124 : (isNusantaraSeaZone ? -128 : (isDragonNestRelic ? -86.2 : (region.id === 2 ? -63.5 : region.zStart - 18)));
        const mysteryX = isFantasySeaZone ? 5.5 : (isNusantaraSeaZone ? 2.1 : (isDragonNestRelic ? 2.1 : 3.2));

        const mysteryGroup = new THREE.Group();
        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x475569 }));
        pedestal.position.y = 0.25;
        const relicCore = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.58, 0),
            new THREE.MeshStandardMaterial({
                color: isDragonNestRelic ? 0xffbe0b : 0xff006e,
                emissive: isDragonNestRelic ? 0xfb8500 : 0x8338ec,
                emissiveIntensity: 0.9
            })
        );
        relicCore.position.y = 1.25;
        mysteryGroup.add(pedestal, relicCore);
        mysteryGroup.position.set(mysteryX, isFantasySeaZone ? 0.3 : 0, mysteryZ);
        scene.add(mysteryGroup);

        if (!isFantasySeaZone) {
            solidColliders.push({ x: mysteryX, z: mysteryZ, radius: 0.7 });
        }

        interactables.push({
            type: 'mystery',
            id: `mystery-${region.id}`,
            isDragonNest: isDragonNestRelic,
            label: isDragonNestRelic
                ? '😴 Naga Tertidur — Tekan [F] Perlahan Ambil Kristal Sarang Naga'
                : `Tekan [F] untuk Memeriksa Artefak: ${region.mystery.title}`,
            position: new THREE.Vector3(mysteryX, 1.0, mysteryZ),
            radius: isFantasySeaZone ? 4.2 : 3.2,
            collected: false,
            mesh: mysteryGroup,
            relicCore,
            data: region.mystery
        });

        // Kristal Energi
        let crystalPositions = [];
        if (isFantasySeaZone) {
            crystalPositions = [[-3.2, -118.5, 1.15], [3.2, -121.5, 1.15], [-3.5, -124.5, 1.15], [3.5, -127.5, 1.15]];
        } else if (isNusantaraSeaZone) {
            crystalPositions = [[-1.6, -116, 1.15], [1.6, -124, 1.15], [-1.6, -132, 1.15]];
        } else if (modeData.id === 'fantasy' && region.id === 1) {
            crystalPositions = [[-2.0, region.zStart - 11, 1.15], [0.0, -17.5, 2.05]];
        } else if (region.id === 2) {
            crystalPositions = [[-1.6, -47, 1.15], [1.6, -57, 1.15]];
        } else {
            crystalPositions = [[-2.2, region.zStart - 12, 1.15], [-2.2, region.zStart - 24, 1.15]];
        }

        crystalPositions.forEach(([cx, cz, cy], cIdx) => {
            const crystalGroup = new THREE.Group();
            const outerCrystal = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.58, 0),
                new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00bbf9, emissiveIntensity: 0.75 })
            );
            outerCrystal.scale.set(0.85, 1.35, 0.85);
            crystalGroup.add(outerCrystal);
            crystalGroup.position.set(cx, cy, cz);
            scene.add(crystalGroup);

            interactables.push({
                type: 'crystal',
                id: `crystal-${region.id}-${cIdx}`,
                baseY: cy,
                position: new THREE.Vector3(cx, cy, cz),
                radius: isFantasySeaZone ? 2.65 : 1.9,
                collected: false,
                mesh: crystalGroup,
                outerCrystal
            });
        });
    });

    return interactables;
}