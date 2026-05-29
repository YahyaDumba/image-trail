// components/TextAnimation.tsx
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";

type DissolveMesh = THREE.Mesh<
  THREE.BufferGeometry,
  THREE.ShaderMaterial
> & {
  progress: number;
};

export default function TextAnimation() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      5000
    );

    camera.position.z = 180;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(5, 5, 5);

    scene.add(directionalLight);

    let animationFrameId = 0;
    let mesh: DissolveMesh | null = null;

    const loader = new FontLoader();

    loader.load(
      "/fonts/helvetiker_bold.typeface.json",
      (font) => {
        const textGeometry = new TextGeometry("10TURTLE", {
          font,
          size: 22,
          depth: 5,
          curveSegments: 12,
          bevelEnabled: true,
          bevelThickness: 1,
          bevelSize: 0.6,
          bevelSegments: 5,
        });

        textGeometry.center();

        const geometry = textGeometry.toNonIndexed();

        const positionAttribute = geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;

        const count = positionAttribute.count;

        const randoms = new Float32Array(count);
        const offsets = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
          randoms[i] = Math.random();

          offsets[i * 3 + 0] = (Math.random() - 0.5) * 120;
          offsets[i * 3 + 1] = (Math.random() - 0.5) * 120;
          offsets[i * 3 + 2] = (Math.random() - 0.5) * 120;
        }

        geometry.setAttribute(
          "aRandom",
          new THREE.BufferAttribute(randoms, 1)
        );

        geometry.setAttribute(
          "aOffset",
          new THREE.BufferAttribute(offsets, 3)
        );

        const material = new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.DoubleSide,

          uniforms: {
            uProgress: { value: 0 },
            uColor1: { value: new THREE.Color("#7ee7ff") },
            uColor2: { value: new THREE.Color("#ffffff") },
          },

          vertexShader: `
            uniform float uProgress;

            attribute float aRandom;
            attribute vec3 aOffset;

            varying float vRandom;

            void main() {
              vRandom = aRandom;

              vec3 transformed = position;

              float progress = smoothstep(
                aRandom * 0.2,
                1.0,
                uProgress
              );

              transformed += aOffset * progress;

              transformed.x += sin(progress * 6.2831 + aRandom * 10.0) * 6.0;
              transformed.y += cos(progress * 6.2831 + aRandom * 10.0) * 6.0;

              vec4 modelPosition = modelMatrix * vec4(transformed, 1.0);
              vec4 viewPosition = viewMatrix * modelPosition;
              vec4 projectedPosition = projectionMatrix * viewPosition;

              gl_Position = projectedPosition;
            }
          `,

          fragmentShader: `
            uniform vec3 uColor1;
            uniform vec3 uColor2;

            varying float vRandom;

            void main() {

              vec3 color = mix(uColor1, uColor2, vRandom);

              gl_FragColor = vec4(color, 1.0);
            }
          `,
        });

        mesh = new THREE.Mesh(geometry, material) as DissolveMesh;

        scene.add(mesh);

        const tl = gsap.timeline({
          paused: true,
        });

        tl.to(material.uniforms.uProgress, {
          value: 1,
          duration: 1.8,
          ease: "power3.out",
        });

        const onEnter = () => {
          tl.play();
        };

        const onLeave = () => {
          tl.reverse();
        };

        container.addEventListener("mouseenter", onEnter);
        container.addEventListener("mouseleave", onLeave);

        const clock = new THREE.Clock();

        const animate = () => {
          animationFrameId = requestAnimationFrame(animate);

          const elapsed = clock.getElapsedTime();

          if (mesh) {
            mesh.rotation.y = elapsed * 0.25;
            mesh.rotation.x =
              Math.sin(elapsed * 0.4) * 0.08;
          }

          renderer.render(scene, camera);
        };

        animate();

        const handleResize = () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();

          renderer.setSize(
            window.innerWidth,
            window.innerHeight
          );
        };

        window.addEventListener("resize", handleResize);

        return () => {
          window.removeEventListener(
            "resize",
            handleResize
          );

          container.removeEventListener(
            "mouseenter",
            onEnter
          );

          container.removeEventListener(
            "mouseleave",
            onLeave
          );
        };
      }
    );

    return () => {
      cancelAnimationFrame(animationFrameId);

      renderer.dispose();

      if (mesh) {
        mesh.geometry.dispose();

        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }

        scene.remove(mesh);
      }

      if (
        renderer.domElement &&
        container.contains(renderer.domElement)
      ) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-full cursor-pointer overflow-hidden bg-black"
    >
      <div className="pointer-events-none absolute bottom-10 left-1/2 z-10 -translate-x-1/2 text-sm uppercase tracking-[0.35em] text-white/40">
        Hover to disintegrate
      </div>
    </div>
  );
}