import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CampusQuestEngine } from './quest/engine';
import { fetchSeniorTip, fetchWorldRecap, fetchWorldStory, WORLD_STORY_FALLBACKS } from './quest/fallbacks';
import { getFreshLevel, WORLD_PALETTES } from './quest/levels';
import { configureAudio, startMusic, stopMusic } from './quest/sound';
import {
  createDefaultSave,
  getTotalStars,
  getWorldStars,
  loadQuestSave,
  writeQuestSave,
} from './quest/storage';
import type {
  HudSnapshot,
  LevelClearResult,
  LevelFailResult,
  QuestSave,
  ScreenMode,
  SkinId,
  TrailId,
  WorldId,
} from './quest/types';
import { CinematicIntro } from './quest/components/CinematicIntro';
import { GameHud } from './quest/components/GameHud';
import { LevelIntroCard } from './quest/components/LevelIntroCard';
import { ClearOverlay, FailOverlay, PauseOverlay } from './quest/components/LevelOverlay';
import { LoadingScreen } from './quest/components/LoadingScreen';
import { SettingsModal } from './quest/components/SettingsModal';
import { TitleMenu } from './quest/components/TitleMenu';
import { TouchControls } from './quest/components/TouchControls';
import { WorldMap } from './quest/components/WorldMap';

const INITIAL_HUD: HudSnapshot = {
  levelNumber: 1,
  worldId: 1,
  worldName: 'Hostel',
  levelTitle: 'First Bell',
  orderHint: 'HOSTEL KIT',
  checklist: [],
  hearts: 3,
  maxHearts: 3,
  heartPopKey: 0,
  collected: 0,
  totalItems: 3,
  wrongGrabs: 0,
  timeLeft: 90,
  timeLimit: 90,
  elapsed: 0,
  dashReady: 1,
  crouching: false,
  inSilentZone: false,
  exitUnlocked: false,
  nearInteractLabel: null,
  bossHp: 0,
  bossMaxHp: 3,
  isBoss: false,
  streak: 0,
  peeksLeft: 1,
  peekTimer: 0,
  speedBoostTimer: 0,
  quietShieldTimer: 0,
  toast: null,
};

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<CampusQuestEngine | null>(null);

  const [save, setSave] = useState<QuestSave>(() => {
    const loaded = loadQuestSave();
    configureAudio(loaded.muted, loaded.volume);
    return loaded;
  });
  const saveRef = useRef(save);
  saveRef.current = save;

  const [screen, setScreen] = useState<ScreenMode>('LOADING');
  const screenRef = useRef<ScreenMode>('LOADING');
  screenRef.current = screen;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [activeLevelNum, setActiveLevelNum] = useState(1);
  const [storyText, setStoryText] = useState(WORLD_STORY_FALLBACKS[1]);
  const [clearResult, setClearResult] = useState<LevelClearResult | null>(null);
  const [worldRecap, setWorldRecap] = useState<{ recap: string; grade: string } | null>(null);
  const [failResult, setFailResult] = useState<LevelFailResult | null>(null);
  const [seniorTip, setSeniorTip] = useState<string | null>(null);
  const [modal, setModal] = useState<'how_to_play' | 'settings' | null>(null);
  const [showSafeAreas, setShowSafeAreas] = useState(false);
  const modalRef = useRef(modal);
  modalRef.current = modal;

  const updateSave = useCallback((updater: (prev: QuestSave) => QuestSave) => {
    setSave((prev) => {
      const next = updater(prev);
      saveRef.current = next;
      writeQuestSave(next);
      return next;
    });
  }, []);

  // Boot the 2.5D Canvas Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new CampusQuestEngine(canvas, () => saveRef.current, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onLevelClear: (res) => {
        setClearResult(res);
        setWorldRecap(null);
        setScreen('LEVEL_CLEAR');

        updateSave((prev) => {
          const existing = prev.levels[res.levelNumber];
          const bestStars = Math.max(existing?.stars || 0, res.starsEarned);
          const bestTime =
            existing?.bestTime != null ? Math.min(existing.bestTime, res.timeSec) : res.timeSec;
          const nextUnlocked = Math.max(prev.unlockedLevel, Math.min(50, res.levelNumber + 1));
          return {
            ...prev,
            unlockedLevel: nextUnlocked,
            levels: {
              ...prev.levels,
              [res.levelNumber]: {
                stars: bestStars,
                bestTime,
                fails: existing?.fails || 0,
              },
            },
          };
        });

        // Fetch AI end-of-world recap when finishing level 10, 20, 30, 40, or 50
        if (res.worldCompleted) {
          const wStars = getWorldStars(saveRef.current, res.worldId);
          fetchWorldRecap(res.worldId, res.worldName, wStars, 30, res.timeSec * 8).then((rc) => {
            setWorldRecap(rc);
          });
        }
      },
      onLevelFail: (res) => {
        setFailResult(res);
        setSeniorTip(null);
        setScreen('LEVEL_FAIL');

        updateSave((prev) => {
          const existing = prev.levels[res.levelNumber];
          return {
            ...prev,
            levels: {
              ...prev.levels,
              [res.levelNumber]: {
                stars: existing?.stars || 0,
                bestTime: existing?.bestTime ?? null,
                fails: res.failCount,
              },
            },
          };
        });

        // Show AI "senior's tip" when a player fails a level 3+ times
        if (res.failCount >= 3) {
          fetchSeniorTip(res.worldId, res.worldName, res.levelNumber, res.levelTitle, res.failCount).then(
            (tip) => setSeniorTip(tip),
          );
        }
      },
    });

    engineRef.current = engine;
    engine.resize();
    engine.setMode('TITLE');
    engine.start();

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      engine.stop();
      stopMusic();
      engineRef.current = null;
    };
  }, [updateSave]);

  // Global keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (modalRef.current) {
        if (e.code === 'Escape') setModal(null);
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (screenRef.current === 'PLAYING') {
          engineRef.current?.setMode('PAUSED');
          engineRef.current?.clearInputs();
          setScreen('PAUSED');
        } else if (screenRef.current === 'PAUSED') {
          engineRef.current?.setMode('PLAYING');
          setScreen('PLAYING');
        }
        return;
      }
      if (screenRef.current !== 'PLAYING') return;
      engineRef.current?.setKey(e.code, true);
      if (!e.repeat && (e.code === 'Space' || e.code === 'KeyE')) {
        engineRef.current?.triggerAction();
      }
      if (!e.repeat && e.code === 'KeyQ') {
        engineRef.current?.triggerPeek();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.setKey(e.code, false);
    };
    const onBlur = () => {
      engineRef.current?.clearInputs();
    };
    const onVisibility = () => {
      if (document.hidden && screenRef.current === 'PLAYING') {
        engineRef.current?.setMode('PAUSED');
        engineRef.current?.clearInputs();
        setScreen('PAUSED');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const launchLevel = useCallback(
    (levelNumber: number) => {
      const def = getFreshLevel(levelNumber);
      const pal = WORLD_PALETTES[def.worldId];
      setActiveLevelNum(levelNumber);
      setClearResult(null);
      setFailResult(null);
      setSeniorTip(null);

      // Show cached or fallback world story immediately, then enrich with Gemini
      const cached = saveRef.current.worldStories[def.worldId];
      setStoryText(cached || WORLD_STORY_FALLBACKS[def.worldId]);
      if (!cached) {
        fetchWorldStory(def.worldId, pal.name).then((text) => {
          setStoryText(text);
          updateSave((prev) => ({
            ...prev,
            worldStories: { ...prev.worldStories, [def.worldId]: text },
          }));
        });
      }

      engineRef.current?.loadLevel(levelNumber);
      engineRef.current?.setMode('PAUSED'); // hold world visible behind intro card
      setScreen('LEVEL_INTRO');
      startMusic(def.worldId);
    },
    [updateSave],
  );

  const beginPlayingFromIntro = useCallback(() => {
    engineRef.current?.setMode('PLAYING');
    setScreen('PLAYING');
  }, []);

  const handleLoadingDone = useCallback(() => {
    if (!saveRef.current.introSeen) {
      updateSave((prev) => ({ ...prev, introSeen: true }));
      engineRef.current?.setMode('INTRO');
      setScreen('INTRO');
    } else {
      engineRef.current?.setMode('TITLE');
      setScreen('TITLE');
      startMusic('title');
    }
  }, [updateSave]);

  const handleIntroComplete = useCallback(() => {
    engineRef.current?.setMode('TITLE');
    setScreen('TITLE');
    startMusic('title');
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !saveRef.current.muted;
    configureAudio(nextMuted, saveRef.current.volume);
    updateSave((prev) => ({ ...prev, muted: nextMuted }));
  }, [updateSave]);

  const handleVolumeChange = useCallback(
    (v: number) => {
      configureAudio(saveRef.current.muted, v);
      updateSave((prev) => ({ ...prev, volume: v }));
    },
    [updateSave],
  );

  const handleSelectSkin = useCallback(
    (skin: SkinId) => updateSave((prev) => ({ ...prev, selectedSkin: skin })),
    [updateSave],
  );

  const handleSelectTrail = useCallback(
    (trail: TrailId) => updateSave((prev) => ({ ...prev, selectedTrail: trail })),
    [updateSave],
  );

  const handleResetProgress = useCallback(() => {
    const fresh = { ...createDefaultSave(), muted: saveRef.current.muted, volume: saveRef.current.volume };
    saveRef.current = fresh;
    setSave(fresh);
    writeQuestSave(fresh);
    setModal(null);
    engineRef.current?.setMode('TITLE');
    setScreen('TITLE');
  }, []);

  const activeDef = getFreshLevel(activeLevelNum);
  const totalStars = getTotalStars(save);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#f6e7c9] touch-none overscroll-none">
      {/* Full-screen 2.5D HTML5 Game Canvas */}
      <canvas ref={canvasRef} className="block h-full w-full" />

      {screen === 'LOADING' && <LoadingScreen onDone={handleLoadingDone} />}

      {screen === 'INTRO' && (
        <CinematicIntro
          onTimeUpdate={(t) => engineRef.current?.setIntroTime(t)}
          onTitleSlam={() => engineRef.current?.triggerShake(0.42, 11)}
          onComplete={handleIntroComplete}
        />
      )}

      {screen === 'TITLE' && (
        <TitleMenu
          skinId={save.selectedSkin}
          totalStars={totalStars}
          unlockedLevel={save.unlockedLevel}
          muted={save.muted}
          onPlay={() => setScreen('MAP')}
          onOpenMap={() => setScreen('MAP')}
          onOpenHowToPlay={() => setModal('how_to_play')}
          onOpenSettings={() => setModal('settings')}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'MAP' && (
        <WorldMap
          save={save}
          initialWorld={Math.ceil(save.unlockedLevel / 10) as WorldId}
          onSelectLevel={launchLevel}
          onSelectSkin={handleSelectSkin}
          onSelectTrail={handleSelectTrail}
          onBack={() => {
            engineRef.current?.setMode('TITLE');
            setScreen('TITLE');
            startMusic('title');
          }}
        />
      )}

      {screen === 'LEVEL_INTRO' && (
        <LevelIntroCard
          worldId={activeDef.worldId}
          levelNumber={activeDef.number}
          levelTitle={activeDef.title}
          orderHint={activeDef.orderHint}
          targetItems={activeDef.items.filter((i) => i.isTarget)}
          storyText={storyText}
          onStart={beginPlayingFromIntro}
        />
      )}

      {screen === 'PLAYING' && (
        <>
          <GameHud
            hud={hud}
            skinId={save.selectedSkin}
            muted={save.muted}
            onToggleMute={handleToggleMute}
            onPeek={() => engineRef.current?.triggerPeek()}
            onPause={() => {
              engineRef.current?.setMode('PAUSED');
              engineRef.current?.clearInputs();
              setScreen('PAUSED');
            }}
          />
          <TouchControls
            onJoystick={(dx, dy) => engineRef.current?.setJoystick(dx, dy)}
          />
        </>
      )}

      {screen === 'PAUSED' && !modal && (
        <PauseOverlay
          levelLabel={`${WORLD_PALETTES[activeDef.worldId].name.toUpperCase()} · LEVEL ${activeDef.number}`}
          onResume={() => {
            engineRef.current?.setMode('PLAYING');
            setScreen('PLAYING');
          }}
          onRestart={() => launchLevel(activeLevelNum)}
          onOpenMap={() => {
            engineRef.current?.setMode('TITLE');
            setScreen('MAP');
            startMusic('title');
          }}
          onOpenSettings={() => setModal('settings')}
          onTitle={() => {
            engineRef.current?.setMode('TITLE');
            setScreen('TITLE');
            startMusic('title');
          }}
        />
      )}

      {screen === 'LEVEL_CLEAR' && clearResult && (
        <ClearOverlay
          result={clearResult}
          recap={worldRecap}
          onNext={() => {
            if (clearResult.levelNumber >= 50) {
              setScreen('MAP');
              startMusic('title');
            } else {
              launchLevel(clearResult.levelNumber + 1);
            }
          }}
          onReplay={() => launchLevel(clearResult.levelNumber)}
          onMap={() => {
            engineRef.current?.setMode('TITLE');
            setScreen('MAP');
            startMusic('title');
          }}
        />
      )}

      {screen === 'LEVEL_FAIL' && failResult && (
        <FailOverlay
          result={failResult}
          seniorTip={seniorTip}
          onRetry={() => {
            setFailResult(null);
            engineRef.current?.loadLevel(failResult.levelNumber);
            setScreen('PLAYING');
          }}
          onMap={() => {
            engineRef.current?.setMode('TITLE');
            setScreen('MAP');
            startMusic('title');
          }}
        />
      )}

      {modal && (
        <SettingsModal
          mode={modal}
          muted={save.muted}
          volume={save.volume}
          showSafeAreas={showSafeAreas}
          onToggleSafeAreas={() => setShowSafeAreas((prev) => !prev)}
          onToggleMute={handleToggleMute}
          onVolumeChange={handleVolumeChange}
          onReplayIntro={() => {
            setModal(null);
            engineRef.current?.setMode('INTRO');
            setScreen('INTRO');
          }}
          onResetProgress={handleResetProgress}
          onClose={() => setModal(null)}
        />
      )}

      {/* Debug safe-area guide frame */}
      {showSafeAreas && (
        <div className="cq-safe-overlay pointer-events-none fixed z-[60] border-[3px] border-dashed border-[#e03e3e]" />
      )}
    </div>
  );
}

export default App;
