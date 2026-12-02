"use client";

import React, { useEffect, useRef } from "react";
import { ExerciseItem } from "@/data/exercises";

interface ExerciseGifPreviewProps {
  exercise: ExerciseItem;
  size?: "sm" | "lg";
  playing?: boolean;
}

export default function ExerciseGifPreview({
  exercise,
  size = "sm",
  playing = true,
}: ExerciseGifPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = size === "lg" ? 360 : 120;
    const height = size === "lg" ? 210 : 120;
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let animId = 0;
    const startTime = performance.now();

    const m = exercise.muscle.toLowerCase();
    const eq = exercise.equipment.toLowerCase();

    const isUpperPush =
      m.includes("pecho") || m.includes("hombro") || m.includes("tríceps") || m.includes("triceps");
    const isUpperPull =
      m.includes("espalda") || m.includes("trapecio") || m.includes("bíceps") || m.includes("biceps");
    const isForearm = m.includes("antebrazo");
    const isLower =
      m.includes("cuádriceps") ||
      m.includes("cuadriceps") ||
      m.includes("isquiosural") ||
      m.includes("glúteo") ||
      m.includes("gluteo") ||
      m.includes("pantorrilla");
    const isCore = m.includes("abdomen") || m.includes("core");

    const drawFrame = (now: number) => {
      const elapsed = playing ? (now - startTime) / 1000 : 0.4;
      // Ciclo suave de repetición (~2.2 segundos por rep)
      const phase = (Math.sin(elapsed * 2.8) + 1) / 2; // 0 a 1

      ctx.clearRect(0, 0, width, height);

      // Fondo oscuro con rejilla sutil estilo APEX HYBRID
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#101318");
      bgGrad.addColorStop(1, "#090B0E");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      const step = size === "lg" ? 24 : 16;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Suelo
      const floorY = size === "lg" ? height - 28 : height - 16;
      ctx.strokeStyle = "#272B33";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, floorY);
      ctx.lineTo(width - 10, floorY);
      ctx.stroke();

      // Resplandor verde neón detrás del atleta
      const cx = width * 0.5;
      const glow = ctx.createRadialGradient(cx, floorY - height * 0.4, 4, cx, floorY - height * 0.4, height * 0.48);
      glow.addColorStop(0, "rgba(77, 245, 0, 0.22)");
      glow.addColorStop(1, "rgba(77, 245, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const scale = size === "lg" ? 1.45 : 0.72;

      // Posiciones animadas según grupo muscular
      let hipDrop = 0;
      let armLift = 0;
      let hingeTilt = 0;

      if (isLower) {
        hipDrop = phase * 18 * scale;
        hingeTilt = phase * 0.22;
      } else if (isUpperPush) {
        armLift = phase * 24 * scale;
      } else if (isUpperPull) {
        armLift = (1 - phase) * 20 * scale;
        hingeTilt = 0.25;
      } else if (isForearm) {
        armLift = phase * 10 * scale;
      } else if (isCore) {
        hipDrop = phase * 12 * scale;
        hingeTilt = phase * 0.35;
      } else {
        // Cuerpo completo
        hipDrop = phase * 14 * scale;
        armLift = phase * 22 * scale;
      }

      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(scale, scale);

      const ankleY = -4;
      const kneeY = -28 + hipDrop * 0.55;
      const kneeXOffset = isLower ? phase * 10 : 4;
      const hipY = -52 + hipDrop;
      const hipX = hingeTilt * 14;
      const shoulderY = -84 + hipDrop * 0.75 - hingeTilt * 10;
      const shoulderX = hipX + hingeTilt * 24;
      const headY = shoulderY - 13;
      const headX = shoulderX + hingeTilt * 6;

      // Pierna trasera (atenuada)
      ctx.strokeStyle = "#4B5563";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(-6 - kneeXOffset * 0.5, kneeY);
      ctx.lineTo(-8, ankleY);
      ctx.stroke();

      // Pierna delantera (resaltada si es tren inferior)
      ctx.strokeStyle = isLower ? "#4DF500" : "#9CA3AF";
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(8 + kneeXOffset, kneeY);
      ctx.lineTo(10, ankleY);
      ctx.stroke();

      // Torso
      ctx.strokeStyle = isCore || eq.includes("suspensión") ? "#4DF500" : "#E5E7EB";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(shoulderX, shoulderY);
      ctx.stroke();

      // Cabeza
      ctx.fillStyle = "#F3F4F6";
      ctx.beginPath();
      ctx.arc(headX, headY, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Brazo y equipo
      const handX = shoulderX + 14;
      const handY = shoulderY + 18 - armLift;

      ctx.strokeStyle = isUpperPush || isUpperPull || isForearm ? "#4DF500" : "#D1D5DB";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY + 2);
      ctx.lineTo(shoulderX + 10, shoulderY + 12 - armLift * 0.5);
      ctx.lineTo(handX, handY);
      ctx.stroke();

      // Dibujo del equipo según tipo
      if (eq.includes("barra")) {
        ctx.strokeStyle = "#4DF500";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(handX - 18, handY);
        ctx.lineTo(handX + 18, handY);
        ctx.stroke();

        ctx.fillStyle = "#4DF500";
        ctx.fillRect(handX - 20, handY - 7, 4, 14);
        ctx.fillRect(handX + 16, handY - 7, 4, 14);
      } else if (eq.includes("mancuerna")) {
        ctx.fillStyle = "#4DF500";
        ctx.fillRect(handX - 8, handY - 5, 16, 10);
      } else if (eq.includes("pesa rusa")) {
        ctx.fillStyle = "#4DF500";
        ctx.beginPath();
        ctx.arc(handX, handY + 6, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#4DF500";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(handX, handY + 1, 5, Math.PI, 0);
        ctx.stroke();
      } else if (eq.includes("disco")) {
        ctx.strokeStyle = "#4DF500";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(handX, handY, 8, 0, Math.PI * 2);
        ctx.stroke();
      } else if (eq.includes("polea")) {
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.lineTo(handX, -110);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (eq.includes("banda")) {
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(10, ankleY);
        ctx.quadraticCurveTo(handX - 6, (ankleY + handY) / 2, handX, handY);
        ctx.stroke();
      }

      ctx.restore();

      // Etiqueta GIF en esquina superior derecha
      ctx.fillStyle = "rgba(77, 245, 0, 0.16)";
      ctx.fillRect(width - 34, 6, 28, 15);
      ctx.fillStyle = "#4DF500";
      ctx.font = "bold 9px sans-serif";
      ctx.fillText("GIF", width - 29, 16.5);

      if (playing) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(animId);
  }, [exercise, size, playing]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: size === "lg" ? "100%" : "64px",
        height: size === "lg" ? "210px" : "64px",
      }}
      className="rounded-xl border border-zinc-800 block shrink-0"
    />
  );
}