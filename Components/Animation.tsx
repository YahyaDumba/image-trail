"use client";
import {useEffect, useRef, useState} from "react";
import {gsap} from "gsap";
import "./Animation.css";

const images = [
"/images/img-01.png",
"/images/img-02.png",
"/images/img-03.png",
"/images/img-04.png",
"/images/img-05.png",
"/images/img-06.png",
"/images/img-07.png",
"/images/img-08.png",
"/images/img-09.png",
"/images/img-10.png",
"/images/img-11.png",
"/images/img-12.png",
]

export default function Animation() {
    const containerRef = useRef<HTMLDivElement>(null);
    const indexRef = useRef(0);
    const lastX = useRef(0);
    const lastY = useRef(0);

    const [distanceThreshold, setDistanceThreshold] = useState(150);

    useEffect(() => {
        setDistanceThreshold(window.innerWidth < 900 ? 90 : 150);
    }, []);

    const createTrail = (x: number, y: number) => {
        const img = document.createElement("img");
        img.className = "image";
        img.src = images[indexRef.current];
        indexRef.current = (indexRef.current + 1) % images.length;

        if(containerRef.current) {
            containerRef.current.appendChild(img);
        }

        gsap.set(img, {
            x: x,
            y: y,
            opacity: 1,
            scale: 1,
            rotation: gsap.utils.random(-30, 30),
        });

        gsap.to(img, {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: "power2.out",
        });

        gsap.to(img, {
            scale: 0.2,
            opacity: 0,
            delay: 0.3,
            ease: "power2.in",
                onComplete: () => {
                    img.remove();
                }
        })
    }

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const dx = e.clientX - lastX.current;
            const dy = e.clientY - lastY.current;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if(distance > distanceThreshold) {
                createTrail(e.clientX, e.clientY);
                lastX.current = e.clientX;
                lastY.current = e.clientY;
            };
        };

        window.addEventListener("mousemove", handleMouseMove);

        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [distanceThreshold]);

    return (
       <section ref={containerRef} className="animation-container">
        <div className="text">
            <h1>Animation</h1>
        </div>
        </section>  
    )
}