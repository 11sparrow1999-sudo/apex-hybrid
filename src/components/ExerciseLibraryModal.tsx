"use client";

import React, { useMemo, useState } from "react";
import {
  Dumbbell,
  Search,
  X,
  Plus,
  CheckCircle2,
  SlidersHorizontal,
  Play,
  Sparkles,
} from "lucide-react";
import {
  EXERCISES_CATALOG,
  MUSCLE_GROUPS,
  EQUIPMENT_TYPES,
  ExerciseItem,
  MuscleGroup,
  EquipmentType,
} from "@/data/exercises";
import ExerciseGifPreview from "./ExerciseGifPreview";

interface ExerciseLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExercise: (exercise: ExerciseItem) => void;
}

function ExerciseVisualBadge({ exercise }: { exercise: ExerciseItem }) {
  if (exercise.mediaUrl) {
    const isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(exercise.mediaUrl);
    if (isVideo) {
      return (
        <video
          src={exercise.mediaUrl}
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        />
      );
    }
    return (
      <img
        src={exercise.mediaUrl}
        alt={exercise.name}
        className="h-full w-full object-cover"
      />
    );
  }

  const highlightMap: Record<
    MuscleGroup,
    { cx: number; cy: number; r: number; label: string }
  > = {
    Pecho: { cx: 60, cy: 44, r: 13, label: "PECTORAL" },
    Espalda: { cx: 60, cy: 48, r: 14, label: "DORSAL" },
    Hombros: { cx: 60, cy: 36, r: 15, label: "DELTOIDES" },
    Bíceps: { cx: 36, cy: 52, r: 9, label: "BÍCEPS" },
    Tríceps: { cx: 84, cy: 52, r: 9, label: "TRÍCEPS" },
    "Abdomen y Core": { cx: 60, cy: 62, r: 11, label: "CORE" },
    Cuádriceps: { cx: 52, cy: 86, r: 12, label: "CUÁDRICEPS" },
    Isquiosurales: { cx: 68, cy: 86, r: 12, label: "ISQUIOS" },
    Glúteos: { cx: 60, cy: 74, r: 12, label: "GLÚTEOS" },
    Pantorrillas: { cx: 60, cy: 106, r: 10, label: "GEMELOS" },
    "Cuerpo Completo": { cx: 60, cy: 60, r: 22, label: "FULL BODY" },
    Trapecios: { cx: 60, cy: 32, r: 12, label: "TRAPECIOS" },
    Antebrazos: { cx: 32, cy: 62, r: 8, label: "ANTEBRAZOS" },
  };

  const target = highlightMap[exercise.muscle];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-2">
      <svg viewBox="0 0 120 120" className="h-24 w-24">
        <circle
          cx="60"
          cy="18"
          r="8"
          fill="#27272a"
          stroke="#52525b"
          strokeWidth="1.5"
        />
        <path
          d="M42 34 L78 34 L73 72 L47 72 Z"
          fill="#18181b"
          stroke="#3f3f46"
          strokeWidth="1.5"
        />
        <line
          x1="42"
          y1="36"
          x2="28"
          y2="66"
          stroke="#3f3f46"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="78"
          y1="36"
          x2="92"
          y2="66"
          stroke="#3f3f46"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="52"
          y1="72"
          x2="48"
          y2="112"
          stroke="#3f3f46"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="68"
          y1="72"
          x2="72"
          y2="112"
          stroke="#3f3f46"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <circle
          cx={target.cx}
          cy={target.cy}
          r={target.r}
          fill="rgba(163, 230, 53, 0.25)"
          stroke="#a3e635"
          strokeWidth="2"
        />
        <circle cx={target.cx} cy={target.cy} r="3.5" fill="#a3e635" />
      </svg>
      <span className="mt-1 rounded bg-lime-400/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-lime-300">
        {target.label}
      </span>
    </div>
  );
}

export default function ExerciseLibraryModal({
  isOpen,
  onClose,
  onAddExercise,
}: ExerciseLibraryModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | "Todos">("Todos");
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentType | "Todos">("Todos");
  const [activeExercise, setActiveExercise] = useState<ExerciseItem | null>(null);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const filteredExercises = useMemo(() => {
    return EXERCISES_CATALOG.filter((item) => {
      const matchesMuscle =
        selectedMuscle === "Todos" || item.muscle === selectedMuscle;
      const matchesEquipment =
        selectedEquipment === "Todos" || item.equipment === selectedEquipment;
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.muscle.toLowerCase().includes(q) ||
        item.equipment.toLowerCase().includes(q);
      return matchesMuscle && matchesEquipment && matchesQuery;
    });
  }, [searchTerm, selectedMuscle, selectedEquipment]);

  if (!isOpen) return null;

  const handleQuickAdd = (exercise: ExerciseItem) => {
    onAddExercise(exercise);
    setAddedIds((prev) => ({ ...prev, [exercise.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [exercise.id]: false }));
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-zinc-950 text-white shadow-2xl sm:h-[86vh] sm:rounded-3xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/80 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white">
                Biblioteca de Ejercicios APEX
              </h2>
              <p className="text-xs text-zinc-400">
                {filteredExercises.length} de {EXERCISES_CATALOG.length} ejercicios disponibles
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 hover:bg-zinc-700 hover:text-white"
            aria-label="Cerrar biblioteca"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Buscador y Filtros */}
        <div className="space-y-2.5 border-b border-zinc-800/80 bg-zinc-950 px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar ejercicio (ej. búlgara, polea, banda, barra, rusa)..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pl-9 pr-9 text-sm text-white placeholder-zinc-500 focus:border-lime-400 focus:outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <Sparkles className="h-3.5 w-3.5 text-lime-400" />
              <span>Grupo Muscular</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedMuscle("Todos")}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedMuscle === "Todos"
                    ? "bg-lime-400 text-black"
                    : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                Todos
              </button>
              {MUSCLE_GROUPS.map((muscle) => (
                <button
                  key={muscle}
                  onClick={() => setSelectedMuscle(muscle)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                    selectedMuscle === muscle
                      ? "bg-lime-400 text-black"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {muscle}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <SlidersHorizontal className="h-3.5 w-3.5 text-lime-400" />
              <span>Equipamiento</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedEquipment("Todos")}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedEquipment === "Todos"
                    ? "bg-white text-black"
                    : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                Todo equipo
              </button>
              {EQUIPMENT_TYPES.map((eq) => (
                <button
                  key={eq}
                  onClick={() => setSelectedEquipment(eq)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                    selectedEquipment === eq
                      ? "bg-white text-black"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lista de resultados */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {filteredExercises.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
              <p className="text-sm font-semibold text-zinc-300">
                No hay ejercicios con esa combinación de filtros.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedMuscle("Todos");
                  setSelectedEquipment("Todos");
                }}
                className="mt-3 rounded-xl bg-lime-400 px-4 py-2 text-xs font-extrabold text-black"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            filteredExercises.map((exercise) => {
              const isAdded = Boolean(addedIds[exercise.id]);
              return (
                <div
                  key={exercise.id}
                  className="flex items-stretch gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-2.5 transition hover:border-zinc-700"
                >
                  {/* GIF animado en tarjeta */}
                  <button
                    onClick={() => setActiveExercise(exercise)}
                    className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
                    title="Ver técnica y animación"
                  >
                    <ExerciseGifPreview exercise={exercise} size="sm" playing={true} />
                  </button>

                  {/* Info principal y botones */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-lime-400/15 px-2 py-0.5 text-[10px] font-bold text-lime-300">
                          {exercise.muscle}
                        </span>
                        <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                          {exercise.equipment}
                        </span>
                      </div>
                      <button
                        onClick={() => setActiveExercise(exercise)}
                        className="mt-1 text-left text-sm font-bold leading-snug text-white hover:text-lime-300"
                      >
                        {exercise.name}
                      </button>
                      <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                        {exercise.cues[0]}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => setActiveExercise(exercise)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
                      >
                        <Play className="h-3 w-3 text-lime-400" />
                        <span>Técnica</span>
                      </button>
                      <button
                        onClick={() => handleQuickAdd(exercise)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                          isAdded
                            ? "bg-emerald-500 text-black"
                            : "bg-lime-400 text-black hover:bg-lime-300"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Añadido</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Añadir</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Ficha detallada de técnica al tocar un ejercicio */}
        {activeExercise && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-md overflow-hidden rounded-3xl border border-zinc-700 bg-zinc-900 p-5 text-white shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-lime-400/15 px-2 py-0.5 text-[11px] font-bold text-lime-300">
                    {activeExercise.muscle} • {activeExercise.equipment}
                  </span>
                  <h3 className="mt-1.5 text-lg font-extrabold text-white">
                    {activeExercise.name}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveExercise(null)}
                  className="rounded-xl bg-zinc-800 p-1.5 text-zinc-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* GIF grande + diagrama anatómico */}
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-1.5">
                  <ExerciseGifPreview exercise={activeExercise} size="lg" playing={true} />
                </div>
                <div className="h-44 overflow-hidden rounded-2xl border border-zinc-800">
                  <ExerciseVisualBadge exercise={activeExercise} />
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-lime-400">
                  Claves de ejecución técnica
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-zinc-200">
                  {activeExercise.cues.map((cue, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400" />
                      <span>{cue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => {
                    handleQuickAdd(activeExercise);
                    setActiveExercise(null);
                  }}
                  className="flex-1 rounded-xl bg-lime-400 py-2.5 text-sm font-extrabold text-black hover:bg-lime-300"
                >
                  + Añadir a mi entrenamiento
                </button>
                <button
                  onClick={() => setActiveExercise(null)}
                  className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-200"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}