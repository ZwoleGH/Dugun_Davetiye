"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type EnvelopeSceneProps = {
  opened: boolean;
  onOpen: () => void;
};

function createInitialsTexture(initials: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;

  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(102, 17, 22, 0.96)";
  context.beginPath();
  context.ellipse(256, 256, 164, 164, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(245, 223, 163, 0.92)";
  context.lineWidth = 12;
  context.beginPath();
  context.ellipse(256, 256, 164, 164, 0, 0, Math.PI * 2);
  context.stroke();

  context.fillStyle = "rgba(245, 223, 163, 0.98)";
  context.font = "bold 174px Georgia, serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(initials, 256, 270);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPaperTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;

  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, "#fffaf2");
  background.addColorStop(0.55, "#f6ead9");
  background.addColorStop(1, "#efe0c8");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const grain = context.createImageData(canvas.width, canvas.height);
  for (let index = 0; index < grain.data.length; index += 4) {
    const noise = 220 + Math.floor(Math.random() * 26) - 13;
    grain.data[index] = noise;
    grain.data[index + 1] = noise - 6;
    grain.data[index + 2] = noise - 16;
    grain.data[index + 3] = 18;
  }
  context.putImageData(grain, 0, 0);

  context.strokeStyle = "rgba(180, 148, 98, 0.08)";
  context.lineWidth = 1;
  for (let row = 0; row < 18; row += 1) {
    const y = (row / 18) * canvas.height;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y + Math.sin(row * 0.85) * 2);
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.08, 1.08);
  return texture;
}

function buildInitials(name: string) {
  return name
    .split(/\s*&\s*|\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("&")
    .slice(0, 3)
    .toUpperCase();
}

export function EnvelopeScene({ opened, onOpen }: EnvelopeSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(opened);
  const onOpenRef = useRef(onOpen);

  useEffect(() => {
    openedRef.current = opened;
  }, [opened]);

  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = null;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.08, 9.05);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.dataset.engine = "three.js r184";
    host.appendChild(renderer.domElement);

    const root = new THREE.Group();
    root.scale.setScalar(1.03);
    scene.add(root);

    const ambientLight = new THREE.AmbientLight(0xfff1dc, 1.35);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight(0xfff7eb, 0x7a5d34, 1.15);
    hemisphereLight.position.set(0, 6, 0);
    scene.add(hemisphereLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
    keyLight.position.set(-2.4, 4.8, 8.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf2d9af, 0.52);
    fillLight.position.set(4, -1, 5);
    scene.add(fillLight);

    const envelopeGroup = new THREE.Group();
    root.add(envelopeGroup);

    const cream = new THREE.MeshStandardMaterial({
      color: 0xf0ddbf,
      roughness: 1,
      metalness: 0.0,
    });
    const warmCream = new THREE.MeshStandardMaterial({
      color: 0xe7d0b0,
      roughness: 1,
      metalness: 0.0,
    });
    const lineMat = new THREE.MeshStandardMaterial({
      color: 0xd6c1a1,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.82,
    });
    const sealMat = new THREE.MeshStandardMaterial({
      color: 0x7f1019,
      roughness: 0.62,
      metalness: 0.08,
    });
    const paperTexture = createPaperTexture();
    if (paperTexture) {
      cream.map = paperTexture;
      cream.needsUpdate = true;
      warmCream.map = paperTexture;
      warmCream.needsUpdate = true;
    }

    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-2.95, -1.6);
    bodyShape.lineTo(2.95, -1.6);
    bodyShape.lineTo(2.95, 1.6);
    bodyShape.lineTo(-2.95, 1.6);
    bodyShape.lineTo(-2.95, -1.6);

    const body = new THREE.Mesh(new THREE.ShapeGeometry(bodyShape), cream);
    body.position.z = 0.01;
    envelopeGroup.add(body);

    const bodyOutline = new THREE.Mesh(
      new THREE.ShapeGeometry(bodyShape),
      new THREE.MeshBasicMaterial({ color: 0xc3ab84, transparent: true, opacity: 0.18 }),
    );
    bodyOutline.position.z = 0.015;
    envelopeGroup.add(bodyOutline);

    const makeTriangle = (points: Array<[number, number]>, material: THREE.Material) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let index = 1; index < points.length; index += 1) {
        shape.lineTo(points[index][0], points[index][1]);
      }
      shape.lineTo(points[0][0], points[0][1]);
      const geometry = new THREE.ShapeGeometry(shape);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = 0.1;
      return mesh;
    };

    const topFlap = makeTriangle(
      [
        [-2.95, 1.6],
        [0, 0.2],
        [2.95, 1.6],
      ],
      warmCream,
    );

    const leftFlap = makeTriangle(
      [
        [-2.95, -1.6],
        [0, 0.2],
        [-2.95, 1.6],
      ],
      lineMat,
    );

    const rightFlap = makeTriangle(
      [
        [2.95, -1.6],
        [0, 0.2],
        [2.95, 1.6],
      ],
      lineMat,
    );

    const bottomFlap = makeTriangle(
      [
        [-2.95, -1.6],
        [0, 0.2],
        [2.95, -1.6],
      ],
      new THREE.MeshStandardMaterial({
        color: 0xf0dcc0,
        roughness: 0.98,
        metalness: 0,
        transparent: true,
        opacity: 0.92,
      }),
    );

    envelopeGroup.add(topFlap, leftFlap, rightFlap, bottomFlap);

    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 0.05, 0.018),
      new THREE.MeshBasicMaterial({ color: 0x9f8460, transparent: true, opacity: 0.42 }),
    );
    slot.position.set(0, 1.02, 0.08);
    slot.rotation.z = Math.PI * 0.004;
    envelopeGroup.add(slot);

    const slotShadow = new THREE.Mesh(
      new THREE.BoxGeometry(3.34, 0.08, 0.012),
      new THREE.MeshBasicMaterial({ color: 0x4f3c24, transparent: true, opacity: 0.18 }),
    );
    slotShadow.position.set(0, 0.99, 0.075);
    envelopeGroup.add(slotShadow);

    const topLine = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.024, 0.01),
      new THREE.MeshStandardMaterial({ color: 0xc9b08e, transparent: true, opacity: 0.56 }),
    );
    topLine.position.set(0, 0.98, 0.09);
    topLine.rotation.z = Math.PI * 0.02;
    envelopeGroup.add(topLine);

    const diagonalLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 2.7, 0.01),
      new THREE.MeshStandardMaterial({ color: 0xd7c4a4, transparent: true, opacity: 0.58 }),
    );
    diagonalLeft.position.set(-0.98, 0.08, 0.1);
    diagonalLeft.rotation.z = Math.PI * 0.25;
    envelopeGroup.add(diagonalLeft);

    const diagonalRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 2.7, 0.01),
      new THREE.MeshStandardMaterial({ color: 0xd7c4a4, transparent: true, opacity: 0.58 }),
    );
    diagonalRight.position.set(0.98, 0.08, 0.1);
    diagonalRight.rotation.z = -Math.PI * 0.25;
    envelopeGroup.add(diagonalRight);

    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.075, 24), sealMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -0.05, 0.12);
    seal.renderOrder = 2;
    envelopeGroup.add(seal);

    const initialsTexture = createInitialsTexture(buildInitials("Ahmet & Ayşe"));
    const initials = initialsTexture
      ? new THREE.Mesh(
          new THREE.PlaneGeometry(0.78, 0.78),
          new THREE.MeshBasicMaterial({
            map: initialsTexture,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          }),
        )
      : null;
    if (initials) {
      initials.position.set(0, -0.05, 0.155);
      initials.renderOrder = 3;
      envelopeGroup.add(initials);
    }

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 2.2),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.26,
      }),
    );
    shadow.position.set(0, -1.9, -0.65);
    shadow.scale.set(1.02, 0.5, 1);
    envelopeGroup.add(shadow);

    const pointer = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      open: 0,
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = host.getBoundingClientRect();
      const x = THREE.MathUtils.clamp((clientX - rect.left) / rect.width, 0, 1);
      const y = THREE.MathUtils.clamp((clientY - rect.top) / rect.height, 0, 1);

      pointer.targetX = (x - 0.5) * 1.4;
      pointer.targetY = (0.5 - y) * 1.05;
    };

    const resetPointer = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      updatePointer(event.clientX, event.clientY);
    };

    const onPointerLeave = () => resetPointer();

    const onPointerDown = (event: PointerEvent) => {
      updatePointer(event.clientX, event.clientY);
      onOpenRef.current();
    };

    host.addEventListener("pointermove", onPointerMove as unknown as EventListener);
    host.addEventListener("pointerleave", onPointerLeave as unknown as EventListener);
    host.addEventListener("pointerdown", onPointerDown as unknown as EventListener);

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const clock = new THREE.Clock();
    let frame = 0;

    const animate = () => {
      frame = window.requestAnimationFrame(animate);
      const delta = clock.getDelta();

      pointer.x += (pointer.targetX - pointer.x) * 0.08;
      pointer.y += (pointer.targetY - pointer.y) * 0.08;
      pointer.open += ((openedRef.current ? 1 : 0) - pointer.open) * 0.045;

      root.rotation.y = pointer.x * 0.08;
      root.rotation.x = pointer.y * -0.04;
      root.rotation.z = pointer.x * -0.01;
      root.position.x = pointer.x * 0.03;
      root.position.y = pointer.y * 0.02 + Math.sin(clock.elapsedTime * 1.7) * 0.01;

      envelopeGroup.rotation.x = -0.005 + pointer.open * -0.06;
      envelopeGroup.position.y = pointer.open * 0.05;

      topFlap.rotation.x = pointer.open * -0.64;
      topFlap.position.z = 0.1 + pointer.open * 0.02;
      slot.position.z = 0.08 + pointer.open * 0.004;
      slotShadow.position.z = 0.075 + pointer.open * 0.004;
      seal.position.z = 0.12 + pointer.open * 0.008;
      if (initials) {
        initials.position.z = 0.155 + pointer.open * 0.01;
      }
      shadow.material.opacity = 0.2 + pointer.open * 0.035;
      shadow.position.y = -1.9 - pointer.open * 0.2;
      shadow.scale.x = 1.02 + pointer.x * 0.06;
      shadow.scale.y = 0.5 + pointer.open * 0.03;

      body.material.emissive = new THREE.Color(0x120b06);
      body.material.emissiveIntensity = 0.03 + Math.sin(clock.elapsedTime * 1.4) * 0.006;

      if (delta < 1) {
        renderer.render(scene, camera);
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      host.removeEventListener("pointermove", onPointerMove as unknown as EventListener);
      host.removeEventListener("pointerleave", onPointerLeave as unknown as EventListener);
      host.removeEventListener("pointerdown", onPointerDown as unknown as EventListener);
      renderer.dispose();

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) {
            material.forEach((entry) => entry.dispose());
          } else {
            material.dispose();
          }
        }
      });

      if (initialsTexture) {
        initialsTexture.dispose();
      }

      if (paperTexture) {
        paperTexture.dispose();
      }

      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className="envelope-scene" aria-hidden="true" />;
}