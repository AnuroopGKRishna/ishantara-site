import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  TetrahedronGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

const mount = document.querySelector("[data-vajra-scene]");
const hero = document.querySelector(".vajra-art");
const phaseLabel = document.querySelector("[data-fight-phase]");
const replayButton = document.querySelector("[data-fight-replay]");
const fallbackImage = hero?.querySelector("img");

if (mount instanceof HTMLElement && hero instanceof HTMLElement) {
  let renderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: window.devicePixelRatio <= 1.5,
      powerPreference: "low-power",
    });
  } catch (error) {
    console.error("Vajra Kalari 3D scene could not start; showing the static artwork instead.", error);
  }

  if (renderer) {
    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(-0.15, 3.15, 8.5);
    camera.lookAt(0.7, 1.05, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.append(renderer.domElement);
    hero.classList.add("is-live");
    if (fallbackImage instanceof HTMLImageElement) fallbackImage.setAttribute("aria-hidden", "true");
    if (replayButton instanceof HTMLButtonElement) replayButton.hidden = false;

    scene.add(new HemisphereLight(0xffebc8, 0x18202b, 2.2));
    scene.add(new AmbientLight(0x8c9a9c, 0.8));

    const keyLight = new DirectionalLight(0xffd5a1, 3.5);
    keyLight.position.set(-3, 5, 6);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0xc9e977, 2.6);
    rimLight.position.set(4, 3, -3);
    scene.add(rimLight);

    const floor = new Mesh(
      new PlaneGeometry(80, 80),
      new MeshStandardMaterial({ color: 0x141716, roughness: 0.88, metalness: 0.12 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.12;
    scene.add(floor);

    const arena = new Mesh(
      new CylinderGeometry(2.25, 2.25, 0.08, 48),
      new MeshStandardMaterial({ color: 0x242722, roughness: 0.58, metalness: 0.3 }),
    );
    arena.position.set(1.35, -0.06, 0);
    scene.add(arena);

    const arenaRing = new Mesh(
      new TorusGeometry(2.18, 0.018, 6, 72),
      new MeshBasicMaterial({ color: 0xd8f077, transparent: true, opacity: 0.72 }),
    );
    arenaRing.rotation.x = Math.PI / 2;
    arenaRing.position.set(1.35, 0.005, 0);
    scene.add(arenaRing);

    const centerMark = new Mesh(
      new CircleGeometry(1.45, 48),
      new MeshBasicMaterial({ color: 0x71804c, transparent: true, opacity: 0.11, side: DoubleSide }),
    );
    centerMark.rotation.x = -Math.PI / 2;
    centerMark.position.set(1.35, -0.015, 0);
    scene.add(centerMark);

    const mat = (color, roughness = 0.76, metalness = 0.02) =>
      new MeshStandardMaterial({ color, roughness, metalness });

    const sphere = (radius, material, scale = [1, 1, 1]) => {
      const mesh = new Mesh(new SphereGeometry(radius, 16, 12), material);
      mesh.scale.set(...scale);
      return mesh;
    };

    const capsule = (radius, length, material) =>
      new Mesh(new CapsuleGeometry(radius, length, 4, 10), material);

    function makeSword(material) {
      const sword = new Group();
      const grip = new Mesh(new CylinderGeometry(0.035, 0.045, 0.24, 8), mat(0x31271e));
      grip.position.y = -0.04;
      sword.add(grip);

      const pommel = sphere(0.055, mat(0xb78b46));
      pommel.position.y = -0.18;
      sword.add(pommel);

      const guard = new Mesh(new BoxGeometry(0.34, 0.045, 0.075), mat(0xd0a44c, 0.4, 0.65));
      guard.position.y = 0.1;
      sword.add(guard);

      const blade = new Mesh(
        new BoxGeometry(0.065, 0.94, 0.032),
        new MeshPhysicalMaterial({ color: 0xdce6e4, metalness: 0.86, roughness: 0.2, clearcoat: 0.35 }),
      );
      blade.position.y = 0.59;
      sword.add(blade);

      const tip = new Mesh(new TetrahedronGeometry(0.055, 0), material);
      tip.scale.set(0.7, 1.8, 0.55);
      tip.position.y = 1.08;
      sword.add(tip);
      sword.rotation.z = -0.08;
      return sword;
    }

    function makeShield() {
      const shield = new Group();
      const disk = new Mesh(
        new CylinderGeometry(0.29, 0.29, 0.1, 24),
        new MeshPhysicalMaterial({ color: 0x613b28, metalness: 0.38, roughness: 0.42, clearcoat: 0.3 }),
      );
      disk.rotation.x = Math.PI / 2;
      shield.add(disk);

      const boss = new Mesh(
        new SphereGeometry(0.105, 12, 8),
        new MeshStandardMaterial({ color: 0xd8b45d, metalness: 0.72, roughness: 0.27 }),
      );
      boss.position.z = 0.075;
      shield.add(boss);

      const rim = new Mesh(
        new TorusGeometry(0.27, 0.025, 6, 28),
        new MeshStandardMaterial({ color: 0xb98c4e, metalness: 0.68, roughness: 0.32 }),
      );
      rim.position.z = 0.05;
      shield.add(rim);
      shield.rotation.z = -0.16;
      return shield;
    }

    function makeUrumi() {
      const group = new Group();
      const handle = new Mesh(new CylinderGeometry(0.035, 0.04, 0.27, 8), mat(0x30271d));
      handle.position.y = -0.08;
      group.add(handle);

      const pommel = sphere(0.045, mat(0xd2a74e));
      pommel.position.y = -0.22;
      group.add(pommel);

      const bladeMaterial = new MeshStandardMaterial({ color: 0xffe5a0, metalness: 0.86, roughness: 0.22 });
      const segmentGeometry = new CylinderGeometry(0.014, 0.02, 1, 6);
      const segments = [];
      for (let index = 0; index < 18; index += 1) {
        const segment = new Mesh(segmentGeometry, bladeMaterial);
        group.add(segment);
        segments.push(segment);
      }

      const trailGeometry = new BufferGeometry();
      trailGeometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(19 * 3), 3));
      const trail = new Line(
        trailGeometry,
        new LineBasicMaterial({ color: 0xffe6bd, transparent: true, opacity: 0.7 }),
      );
      group.add(trail);

      const slashGeometry = new BufferGeometry();
      const slashPositions = new Float32BufferAttribute(new Float32Array(19 * 2 * 3), 3);
      slashGeometry.setAttribute("position", slashPositions);
      const slashIndices = [];
      for (let index = 0; index < 18; index += 1) {
        const first = index * 2;
        slashIndices.push(first, first + 1, first + 2, first + 2, first + 1, first + 3);
      }
      slashGeometry.setIndex(slashIndices);
      const slashMaterial = new MeshBasicMaterial({
        color: 0xff9c55,
        transparent: true,
        opacity: 0,
        side: DoubleSide,
        depthWrite: false,
      });
      const slash = new Mesh(slashGeometry, slashMaterial);
      group.add(slash);

      return { group, segments, trail, slash, slashMaterial };
    }

    function makeArm(body, side, skinMaterial, wrapMaterial) {
      const shoulder = new Group();
      shoulder.position.set(side * 0.34, 1.48, 0);
      body.add(shoulder);

      const upperArm = capsule(0.105, 0.34, skinMaterial);
      upperArm.position.y = -0.22;
      shoulder.add(upperArm);

      const elbow = new Group();
      elbow.position.y = -0.43;
      shoulder.add(elbow);

      const lowerArm = capsule(0.078, 0.34, skinMaterial);
      lowerArm.position.y = -0.2;
      elbow.add(lowerArm);

      const cuff = new Mesh(new TorusGeometry(0.083, 0.025, 6, 12), wrapMaterial);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.36;
      elbow.add(cuff);

      const hand = new Group();
      hand.position.y = -0.42;
      elbow.add(hand);
      hand.add(sphere(0.09, skinMaterial, [1, 0.9, 0.85]));

      return { shoulder, elbow, hand };
    }

    function makeLeg(root, side, skinMaterial, clothMaterial) {
      const hip = new Group();
      hip.position.set(side * 0.19, 0.82, 0);
      root.add(hip);

      const trousers = capsule(0.135, 0.42, clothMaterial);
      trousers.position.y = -0.27;
      hip.add(trousers);

      const ankle = new Group();
      ankle.position.y = -0.54;
      hip.add(ankle);
      ankle.add(capsule(0.085, 0.22, skinMaterial));

      const foot = sphere(0.12, skinMaterial, [1.55, 0.58, 1.12]);
      foot.position.set(side * 0.07, -0.14, 0.11);
      ankle.add(foot);

      return hip;
    }

    function makeCloth(color, position, dimensions, phase) {
      const geometry = new PlaneGeometry(dimensions[0], dimensions[1], 4, 10);
      const material = new MeshPhysicalMaterial({
        color,
        roughness: 0.86,
        side: DoubleSide,
        clearcoat: 0.08,
      });
      const cloth = new Mesh(geometry, material);
      cloth.position.set(...position);
      cloth.rotation.z = -0.2;
      cloth.userData.motionPhase = phase;
      return cloth;
    }

    function makeFighter(colors, weaponKind, facing) {
      const root = new Group();
      root.rotation.y = facing;

      const body = new Group();
      root.add(body);

      const skinMaterial = mat(colors.skin, 0.78);
      const clothMaterial = mat(colors.cloth, 0.82);
      const wrapMaterial = mat(colors.trim, 0.5, 0.25);
      const hairMaterial = mat(0x171719, 0.9);

      const torso = capsule(0.29, 0.48, skinMaterial);
      torso.scale.x = 1.15;
      torso.position.y = 1.34;
      body.add(torso);

      [-1, 1].forEach((side) => {
        const pectoral = sphere(0.17, skinMaterial, [1, 0.56, 0.62]);
        pectoral.position.set(side * 0.13, 1.48, 0.19);
        body.add(pectoral);
      });

      const neck = new Mesh(new CylinderGeometry(0.085, 0.11, 0.16, 10), skinMaterial);
      neck.position.y = 1.75;
      body.add(neck);

      const head = sphere(0.19, skinMaterial, [0.92, 1.08, 0.95]);
      head.position.set(0, 1.96, 0.015);
      body.add(head);

      const hair = sphere(0.19, hairMaterial, [1.02, 0.42, 1.02]);
      hair.position.set(0, 2.1, -0.005);
      body.add(hair);

      const eyeMaterial = mat(0x281a16, 0.94);
      [-1, 1].forEach((side) => {
        const eye = sphere(0.018, eyeMaterial, [1.2, 0.7, 0.6]);
        eye.position.set(side * 0.062, 1.99, 0.185);
        body.add(eye);

        const brow = new Mesh(new BoxGeometry(0.068, 0.018, 0.025), hairMaterial);
        brow.position.set(side * 0.062, 2.025, 0.18);
        brow.rotation.z = side * -0.08;
        body.add(brow);
      });

      const nose = sphere(0.034, skinMaterial, [0.7, 1.05, 0.68]);
      nose.position.set(0, 1.95, 0.2);
      body.add(nose);

      const sash = new Mesh(new BoxGeometry(0.16, 0.85, 0.055), clothMaterial);
      sash.position.set(0.02, 1.34, 0.255);
      sash.rotation.z = -0.42;
      body.add(sash);

      const waistWrap = new Mesh(
        new CylinderGeometry(0.23, 0.34, 0.34, 16, 1, true),
        new MeshPhysicalMaterial({ color: colors.cloth, roughness: 0.88, side: DoubleSide }),
      );
      waistWrap.position.y = 0.91;
      body.add(waistWrap);

      const waistband = new Mesh(new TorusGeometry(0.25, 0.035, 6, 20), wrapMaterial);
      waistband.rotation.x = Math.PI / 2;
      waistband.position.y = 1.08;
      body.add(waistband);

      const chestCord = new Mesh(new TorusGeometry(0.25, 0.024, 5, 20, Math.PI), wrapMaterial);
      chestCord.position.set(0, 1.47, 0.05);
      chestCord.rotation.set(0.15, 0, Math.PI * 0.65);
      body.add(chestCord);

      const rightArm = makeArm(body, 1, skinMaterial, wrapMaterial);
      const leftArm = makeArm(body, -1, skinMaterial, wrapMaterial);
      const legs = [
        makeLeg(root, -1, skinMaterial, clothMaterial),
        makeLeg(root, 1, skinMaterial, clothMaterial),
      ];

      const groundShadow = new Mesh(
        new CircleGeometry(0.58, 24),
        new MeshBasicMaterial({ color: 0x050605, transparent: true, opacity: 0.38, depthWrite: false }),
      );
      groundShadow.rotation.x = -Math.PI / 2;
      groundShadow.scale.set(1, 0.52, 1);
      groundShadow.position.set(0.12, -0.012, 0.02);
      root.add(groundShadow);

      const backCloth = makeCloth(colors.trim, [-0.29, 1.08, -0.17], [0.48, 0.78], 0.8);
      const sashTail = makeCloth(colors.cloth, [0.25, 1.11, -0.12], [0.33, 0.67], 2.4);
      root.add(backCloth, sashTail);

      const sword = weaponKind === "sword" ? makeSword(mat(colors.trim, 0.34, 0.72)) : null;
      if (sword) rightArm.hand.add(sword);

      const shield = weaponKind === "shield" ? makeShield() : null;
      if (shield) {
        shield.position.set(0.14, 0.14, 0.2);
        leftArm.hand.add(shield);
      }

      const urumi = weaponKind === "shield" ? makeUrumi() : null;
      if (urumi) rightArm.hand.add(urumi.group);

      root.position.x = weaponKind === "sword" ? 0.15 : 2.75;
      scene.add(root);
      return { root, body, rightArm, leftArm, legs, backCloth, sashTail, sword, shield, urumi };
    }

    const attacker = makeFighter(
      { skin: 0x9a6346, cloth: 0x8d2924, trim: 0xd4a347 },
      "sword",
      0.38,
    );
    const defender = makeFighter(
      { skin: 0x76513f, cloth: 0xe7bd65, trim: 0x355e4d },
      "shield",
      -0.38,
    );

    function makeSparks() {
      const group = new Group();
      const pieces = [];
      for (let index = 0; index < 13; index += 1) {
        const spark = new Mesh(
          new TetrahedronGeometry(0.035, 0),
          new MeshBasicMaterial({ color: index % 3 === 0 ? 0xff784d : 0xffe9a1 }),
        );
        group.add(spark);
        pieces.push(spark);
      }
      scene.add(group);
      return { group, pieces };
    }

    const sparks = makeSparks();
    const up = new Vector3(0, 1, 0);
    const temporaryDirection = new Vector3();
    const cycleLength = 9;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let startTime = performance.now();
    let frameId = 0;
    let lastParryCycle = -1;
    let lastCounterCycle = -1;
    let isInView = true;
    let manualPlayback = false;
    let sparkPosition = new Vector3();
    let sparkStart = -1;

    function smooth(start, end, value) {
      const amount = Math.max(0, Math.min(1, (value - start) / (end - start)));
      return amount * amount * (3 - 2 * amount);
    }

    function lerp(from, to, amount) {
      return from + (to - from) * amount;
    }

    function updateCloth(cloth, time) {
      const positions = cloth.geometry.attributes.position;
      const phase = cloth.userData.motionPhase;
      for (let index = 0; index < positions.count; index += 1) {
        const y = positions.getY(index);
        const wave = Math.sin(time * 4.2 + y * 7 + phase) * Math.max(0, -y + 0.08) * 0.38;
        positions.setZ(index, wave);
      }
      positions.needsUpdate = true;
      cloth.geometry.computeVertexNormals();
      cloth.rotation.z = -0.2 + Math.sin(time * 3.2 + phase) * 0.14;
    }

    function updateUrumi(weapon, time, progress) {
      if (!weapon) return;
      weapon.group.visible = time > 3.05;

      const points = [];
      for (let index = 0; index <= weapon.segments.length; index += 1) {
        const position = index / weapon.segments.length;
        const bend = Math.sin(position * Math.PI) * Math.sin(progress * Math.PI) * 0.44;
        points.push(
          new Vector3(
            -1.18 * progress * position,
            (1 - progress) * 1.55 * position - progress * 1.52 * position * position + bend,
            0.025 + Math.sin(position * 11 + time * 8) * progress * 0.035,
          ),
        );
      }

      weapon.segments.forEach((segment, index) => {
        const first = points[index];
        const second = points[index + 1];
        temporaryDirection.subVectors(second, first);
        const length = temporaryDirection.length();
        segment.position.copy(first).add(second).multiplyScalar(0.5);
        segment.scale.y = length;
        segment.quaternion.setFromUnitVectors(up, temporaryDirection.normalize());
      });

      const attribute = weapon.trail.geometry.attributes.position;
      points.forEach((point, index) => attribute.setXYZ(index, point.x, point.y, point.z));
      attribute.needsUpdate = true;
      weapon.trail.geometry.computeBoundingSphere();

      const slashPositions = weapon.slash.geometry.attributes.position;
      points.forEach((point, index) => {
        const position = index / (points.length - 1);
        const previous = points[Math.max(0, index - 1)];
        const next = points[Math.min(points.length - 1, index + 1)];
        const tangentX = next.x - previous.x;
        const tangentY = next.y - previous.y;
        const magnitude = Math.hypot(tangentX, tangentY) || 1;
        const normalX = -tangentY / magnitude;
        const normalY = tangentX / magnitude;
        const width = (0.025 + progress * 0.065) * (0.25 + position * 0.75);
        slashPositions.setXYZ(index * 2, point.x + normalX * width, point.y + normalY * width, point.z - 0.012);
        slashPositions.setXYZ(index * 2 + 1, point.x - normalX * width, point.y - normalY * width, point.z - 0.012);
      });
      slashPositions.needsUpdate = true;
      weapon.slash.geometry.computeVertexNormals();
      weapon.slash.geometry.computeBoundingSphere();
      const trailFade = 1 - smooth(5.05, 5.7, time);
      weapon.slashMaterial.opacity = progress * trailFade * 0.62;
      weapon.trail.material.opacity = 0.12 + progress * trailFade * 0.58;
    }

    function burstSparks(position, age) {
      sparks.group.position.copy(position);
      sparks.group.visible = age >= 0 && age < 0.34;
      sparks.pieces.forEach((spark, index) => {
        const angle = (index / sparks.pieces.length) * Math.PI * 2;
        const speed = 0.48 + (index % 4) * 0.12;
        spark.position.set(
          Math.cos(angle) * speed * age,
          Math.sin(angle) * speed * age - age * age * 1.1,
          Math.sin(angle * 2) * 0.12,
        );
        spark.scale.setScalar(Math.max(0.01, 1 - age * 2.5));
      });
    }

    function updateScene(time, rawElapsed) {
      const approach = smooth(0, 1.05, time);
      const lunge = smooth(1.34, 1.9, time) * (1 - smooth(2.08, 2.62, time));
      const block = smooth(1.37, 1.85, time) * (1 - smooth(2.6, 3.05, time));
      attacker.root.position.x = lerp(0.15, 0.42, approach) + lunge * 0.2;
      defender.root.position.x = lerp(2.75, 2.42, approach) + lunge * 0.06;
      attacker.root.rotation.y = 0.38 + lunge * 0.12;
      defender.root.rotation.y = -0.38 - block * 0.12;

      const windup = smooth(0.72, 1.42, time);
      const strike = smooth(1.45, 2.12, time);
      const attackerRecovery = smooth(2.14, 2.72, time);
      attacker.rightArm.shoulder.rotation.z = lerp(1.02, 2.52, windup);
      attacker.rightArm.shoulder.rotation.z = lerp(attacker.rightArm.shoulder.rotation.z, 1.12, strike);
      attacker.rightArm.shoulder.rotation.z = lerp(attacker.rightArm.shoulder.rotation.z, 0.86, attackerRecovery);
      attacker.rightArm.elbow.rotation.z = lerp(-0.95, -0.42, windup);
      if (attacker.sword) {
        attacker.sword.rotation.z = lerp(-0.08, -2.3, strike);
        attacker.sword.rotation.z = lerp(attacker.sword.rotation.z, -0.08, attackerRecovery);
      }
      attacker.body.rotation.z = 0.07 * windup - 0.34 * strike + 0.12 * attackerRecovery;

      defender.leftArm.shoulder.rotation.z = lerp(-0.55, -0.85, block);
      defender.leftArm.elbow.rotation.z = lerp(0.45, 0.5, block);
      defender.body.rotation.z = -0.18 * block;

      const counterRaise = smooth(3.08, 3.72, time);
      const counterSlash = smooth(3.75, 4.75, time);
      const counterRecovery = smooth(4.78, 5.38, time);
      const counterReset = smooth(5.1, 5.9, time);
      defender.rightArm.shoulder.rotation.z = lerp(0.24, 2.48, counterRaise);
      defender.rightArm.shoulder.rotation.z = lerp(defender.rightArm.shoulder.rotation.z, 0.25, counterSlash);
      defender.rightArm.shoulder.rotation.z = lerp(defender.rightArm.shoulder.rotation.z, 0.78, counterRecovery);
      defender.rightArm.elbow.rotation.z = lerp(-0.32, 0.08, counterRaise);

      const idleMotion = Math.sin(time * 2.1);
      attacker.body.position.y = Math.abs(idleMotion) * 0.018;
      defender.body.position.y = Math.abs(Math.sin(time * 2.1 + 1)) * 0.018;
      attacker.legs[0].rotation.z = Math.sin(time * 2.4) * 0.035;
      attacker.legs[1].rotation.z = -Math.sin(time * 2.4) * 0.035;
      defender.legs[0].rotation.z = Math.sin(time * 2.2 + 1) * 0.025;
      defender.legs[1].rotation.z = -Math.sin(time * 2.2 + 1) * 0.025;

      updateCloth(attacker.backCloth, time);
      updateCloth(attacker.sashTail, time + 0.5);
      updateCloth(defender.backCloth, time + 0.7);
      updateCloth(defender.sashTail, time + 1.2);
      updateUrumi(defender.urumi, time, counterSlash * (1 - counterReset));

      const cycle = Math.floor(rawElapsed / cycleLength);
      const allowMotionEffects = !reducedMotion.matches || manualPlayback;
      if (allowMotionEffects && cycle !== lastParryCycle && time >= 1.92 && time < 2.3) {
        lastParryCycle = cycle;
        sparkPosition.set(-0.65, 1.12, 0.25);
        defender.root.localToWorld(sparkPosition);
        sparkStart = 1.92;
        window.dispatchEvent(new CustomEvent("vajra:impact", { detail: { kind: "parry" } }));
      }
      if (allowMotionEffects && cycle !== lastCounterCycle && time >= 4.68 && time < 4.98) {
        lastCounterCycle = cycle;
        sparkPosition.set(-0.86, 0.12, 0.3);
        defender.root.localToWorld(sparkPosition);
        sparkStart = 4.68;
        window.dispatchEvent(new CustomEvent("vajra:impact", { detail: { kind: "counter" } }));
      }
      burstSparks(sparkPosition, sparkStart < 0 ? -1 : time - sparkStart);

      if (phaseLabel instanceof HTMLElement) {
        const label =
          time < 1.3 ? "SWORD / WIND-UP" :
          time < 2.8 ? "PARICHA / IMPACT" :
          time < 3.75 ? "PARICHA / RECOVER" :
          time < 5.9 ? "URUMI / COUNTER" :
          "STANCE / RESET";
        if (phaseLabel.textContent !== label) phaseLabel.textContent = label;
      }
    }

    function resize() {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      const narrow = camera.aspect < 0.82;
      camera.fov = narrow ? 50 : 35;
      camera.position.set(narrow ? 1.4 : -0.15, narrow ? 3.5 : 3.15, narrow ? 7.6 : 8.5);
      camera.lookAt(narrow ? 1.4 : 0.7, narrow ? 1.65 : 1.05, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (!frameId) renderer.render(scene, camera);
    }

    function render(now) {
      frameId = 0;
      const rawElapsed = Math.max(0, (now - startTime) / 1000);
      const isManualReducedPlayback = reducedMotion.matches && manualPlayback;
      const time = reducedMotion.matches && !isManualReducedPlayback
        ? 2.15
        : isManualReducedPlayback
          ? Math.min(rawElapsed, cycleLength)
          : rawElapsed % cycleLength;

      updateScene(time, rawElapsed);
      renderer.render(scene, camera);

      if (isManualReducedPlayback && rawElapsed >= cycleLength) {
        manualPlayback = false;
        updateScene(2.15, rawElapsed);
        renderer.render(scene, camera);
        return;
      }

      if (!reducedMotion.matches || manualPlayback) {
        frameId = window.requestAnimationFrame(render);
      }
    }

    function schedule() {
      if (frameId || !isInView || document.visibilityState === "hidden") return;
      frameId = window.requestAnimationFrame(render);
    }

    function replay() {
      startTime = performance.now();
      manualPlayback = reducedMotion.matches;
      lastParryCycle = -1;
      lastCounterCycle = -1;
      sparkStart = -1;
      schedule();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
      } else {
        schedule();
      }
    });

    if ("IntersectionObserver" in window) {
      const sceneObserver = new IntersectionObserver(([entry]) => {
        isInView = entry.isIntersecting;
        if (isInView) schedule();
        else if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      }, { rootMargin: "100px" });
      sceneObserver.observe(hero);
    }

    if (replayButton instanceof HTMLButtonElement) {
      replayButton.addEventListener("click", replay);
    }

    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches && !manualPlayback) {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        updateScene(2.15, 0);
        renderer.render(scene, camera);
      } else {
        schedule();
      }
    });

    renderer.domElement.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      hero.classList.remove("is-live");
      if (fallbackImage instanceof HTMLImageElement) fallbackImage.removeAttribute("aria-hidden");
      if (replayButton instanceof HTMLButtonElement) replayButton.hidden = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    });

    resize();
    updateScene(reducedMotion.matches ? 2.15 : 0, 0);
    renderer.render(scene, camera);
    schedule();
  }
}
