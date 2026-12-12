import { useEffect, useRef, useState } from 'react';
import { playInstallComplete } from '../../utils/novaAudio';

export interface InstallState {
  progress: number;
  stage: string;
}

const INITIAL_PROGRESS = 8;
const PROGRESS_STEP = 18;
const MAX_PROGRESS = 100;
const TICK_INTERVAL_MS = 240;
const VERIFY_STAGE_THRESHOLD = 45;
const CONFIG_STAGE_THRESHOLD = 80;

function getInstallStage(progress: number): string {
  if (progress < VERIFY_STAGE_THRESHOLD) return 'Descargando paquetes...';
  if (progress < CONFIG_STAGE_THRESHOLD) return 'Verificando archivos...';
  return 'Configurando entorno...';
}

export function useSimuladorInstalacion(
  onInstallComplete: (idJuego: number) => void
) {
  const [installing, setInstalling] = useState<Record<number, InstallState>>({});
  const timersRef = useRef<number[]>([]);
  const progressRef = useRef<Record<number, number>>({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearInterval(id));
    };
  }, []);

  const iniciarInstalacion = (idJuego: number) => {
    if (installing[idJuego]) return;

    progressRef.current[idJuego] = INITIAL_PROGRESS;
    setInstalling((prev) => ({
      ...prev,
      [idJuego]: {
        progress: INITIAL_PROGRESS,
        stage: getInstallStage(INITIAL_PROGRESS),
      },
    }));

    const intervalId = window.setInterval(() => {
      const nextProgress = Math.min(
        MAX_PROGRESS,
        (progressRef.current[idJuego] ?? INITIAL_PROGRESS) + PROGRESS_STEP
      );
      progressRef.current[idJuego] = nextProgress;

      if (nextProgress >= MAX_PROGRESS) {
        window.clearInterval(intervalId);
        delete progressRef.current[idJuego];
        setInstalling((prev) => {
          const next = { ...prev };
          delete next[idJuego];
          return next;
        });
        onInstallComplete(idJuego);
        playInstallComplete();
        return;
      }

      setInstalling((prev) => ({
        ...prev,
        [idJuego]: {
          progress: nextProgress,
          stage: getInstallStage(nextProgress),
        },
      }));
    }, TICK_INTERVAL_MS);

    timersRef.current.push(intervalId);
  };

  return { installing, iniciarInstalacion };
}
