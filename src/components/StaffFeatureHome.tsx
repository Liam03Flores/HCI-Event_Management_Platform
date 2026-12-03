import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleAlert,
  CircleHelp,
  Home,
  Lightbulb,
  Map,
  MessageSquare,
  Minus,
  Radio,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../app/store';
import { accessibleChannels, visibleTasks } from '../domain/service';
import { reconcileCountdown, remainingTime } from '../domain/countdown';
import { formatTime, timerLabels } from './CountdownDisplay';
import { Modal, roleLabel } from './ui';

type HomeView = 'tasks' | 'alerts' | 'map' | 'light';

const viewMeta: Record<HomeView, { label: string; action: string }> = {
  tasks: { label: 'Tasks', action: 'TASKS' },
  alerts: { label: 'Alertas', action: 'ALERTAS' },
  map: { label: 'Mapa', action: 'MAP' },
  light: { label: 'Luz de servicio', action: 'LÁMPARA' },
};

function limitCursor(cursor: number, count: number) {
  if (count < 1) return 0;
  return (cursor + count) % count;
}

export function StaffFeatureHome() {
  const { data, user, now, notice, dismiss } = useApp();
  const [view, setView] = useState<HomeView>('tasks');
  const [cursor, setCursor] = useState(0);
  const [channelIndex, setChannelIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [lightOn, setLightOn] = useState(false);
  const [help, setHelp] = useState(false);

  if (!user) return null;

  const countdown = reconcileCountdown(data.countdown, now);
  const remaining = remainingTime(countdown, now);
  const segment = countdown.segments[countdown.currentIndex];
  const tasks = visibleTasks(data, user);
  const taskRows = tasks.filter((task) => task.status !== 'Completada');
  const alerts = data.notifications.filter((notification) => notification.recipientId === user.id);
  const channels = accessibleChannels(data, user);
  const activeChannel = channels[channelIndex % Math.max(1, channels.length)];
  const itemCount = view === 'tasks' ? taskRows.length : view === 'alerts' ? alerts.length : 1;

  useEffect(() => setCursor(0), [view]);
  useEffect(() => {
    if (channelIndex >= channels.length) setChannelIndex(0);
  }, [channelIndex, channels.length]);

  const taskWindow = useMemo(() => {
    const first = Math.max(0, Math.min(cursor - 2, Math.max(0, taskRows.length - 5)));
    return Array.from({ length: 5 }, (_, slot) => ({
      task: taskRows[first + slot],
      index: first + slot,
    }));
  }, [cursor, taskRows]);
  const alertWindow = useMemo(() => {
    const first = Math.max(0, Math.min(cursor - 2, Math.max(0, alerts.length - 5)));
    return Array.from({ length: 5 }, (_, slot) => ({
      alert: alerts[first + slot],
      index: first + slot,
    }));
  }, [alerts, cursor]);

  const move = (step: number) => setCursor((current) => limitCursor(current + step, itemCount));
  const changeChannel = (step: number) => {
    if (channels.length) setChannelIndex((current) => limitCursor(current + step, channels.length));
  };
  const activate = () => {
    if (view === 'tasks') window.location.hash = '/tasks';
    if (view === 'alerts') window.location.hash = '/notifications';
    if (view === 'map') window.location.hash = '/map';
    if (view === 'light') setLightOn((value) => !value);
  };
  const setActiveView = (nextView: HomeView) => {
    setView(nextView);
    if (nextView === 'light') setLightOn((value) => !value);
  };
  const completed = tasks.filter((task) => task.status === 'Completada').length;

  return (
    <div className={`staff-feature-home ${lightOn ? 'service-light-on' : ''}`}>
      <header className="feature-header">
        <div className="feature-timer" aria-label={`Tiempo restante: ${formatTime(remaining)}`}>
          <strong>{formatTime(remaining)}</strong>
          <span>
            ACT {countdown.currentIndex + 1} · {segment.name}
          </span>
        </div>
        <div className="feature-user">
          <div>
            <span>{roleLabel[user.role].toUpperCase()}</span>
            <button
              className="feature-icon-button"
              aria-label="Ayuda"
              onClick={() => setHelp(true)}
            >
              <CircleHelp size={20} />
            </button>
          </div>
          <strong>
            GRUPO: {data.teams.find((team) => team.id === user.teamId)?.name ?? 'SIN EQUIPO'}
          </strong>
        </div>
      </header>

      <div className="feature-network" role="status">
        <span>
          <i /> ONLINE
        </span>
        <small>DEMO LOCAL · SIN SINCRONIZACIÓN</small>
      </div>

      <main className="feature-dynamic" aria-live="polite">
        <div className="feature-dynamic-heading">
          <span>{viewMeta[view].label}</span>
          {view === 'tasks' && <small>{taskRows.length} ACTIVAS</small>}
          {view === 'alerts' && (
            <small>{alerts.filter((alert) => !alert.read).length} SIN LEER</small>
          )}
        </div>

        {view === 'tasks' && (
          <div className="feature-list" role="list" aria-label="Tareas operativas">
            {taskRows.length ? (
              taskWindow.map(({ task, index }) =>
                task ? (
                  <button
                    key={task.id}
                    className={`feature-task-row ${cursor === index ? 'selected' : ''}`}
                    onClick={() => setCursor(index)}
                    role="listitem"
                  >
                    <span className="feature-bullet" aria-hidden="true" />
                    <span>{task.description}</span>
                    <span className="feature-check" aria-label={task.status}>
                      {task.status === 'En curso' ? (
                        <Minus size={16} />
                      ) : task.status === 'Completada' ? (
                        <Check size={16} />
                      ) : (
                        <Square size={16} />
                      )}
                    </span>
                  </button>
                ) : (
                  <div className="feature-empty-row" key={`empty-${index}`} aria-hidden="true" />
                ),
              )
            ) : (
              <p className="feature-empty-message">No hay tareas activas para este momento.</p>
            )}
          </div>
        )}

        {view === 'alerts' && (
          <div className="feature-list" role="list" aria-label="Alertas del equipo">
            {alerts.length ? (
              alertWindow.map(({ alert, index }) =>
                alert ? (
                  <button
                    key={alert.id}
                    className={`feature-alert-row ${cursor === index ? 'selected' : ''}`}
                    onClick={() => setCursor(index)}
                    role="listitem"
                  >
                    <CircleAlert size={17} />
                    <span>{alert.message}</span>
                    {!alert.read && <i aria-label="Sin leer" />}
                  </button>
                ) : (
                  <div className="feature-empty-row" key={`empty-${index}`} aria-hidden="true" />
                ),
              )
            ) : (
              <p className="feature-empty-message">No hay alertas para revisar.</p>
            )}
          </div>
        )}

        {view === 'map' && (
          <div className="feature-placeholder">
            <Map size={36} />
            <strong>Mapa del recinto</strong>
            <p>Vista de referencia. El mapa operativo sigue siendo una sección provisional.</p>
          </div>
        )}

        {view === 'light' && (
          <div className="feature-placeholder">
            <Lightbulb size={36} />
            <strong>{lightOn ? 'Luz de servicio activa' : 'Luz de servicio'}</strong>
            <p>Control visual de alto contraste para zonas con poca iluminación.</p>
          </div>
        )}

        <div className="feature-progress">
          {view === 'tasks' && (
            <span>
              COMPLETED {completed} / {tasks.length}
            </span>
          )}
          {view === 'alerts' && <span>ALERTAS {alerts.length}</span>}
          {view === 'map' && <span>SECCIÓN PROVISIONAL</span>}
          {view === 'light' && <span>{lightOn ? 'ACTIVA' : 'INACTIVA'}</span>}
        </div>
      </main>

      <section className="feature-controls" aria-label="Controles operativos">
        <div className="feature-navigation-module">
          <div className="feature-direction-stack">
            <button aria-label="Elemento anterior" onClick={() => move(-1)}>
              <ChevronUp size={25} />
            </button>
            <button aria-label="Elemento siguiente" onClick={() => move(1)}>
              <ChevronDown size={25} />
            </button>
          </div>
          <button className="feature-hex action" onClick={activate}>
            <Radio size={19} />
            <span>{viewMeta[view].action}</span>
          </button>
          <div className="feature-direction-stack">
            <button aria-label="Elemento anterior" onClick={() => move(-1)}>
              <ChevronUp size={25} />
            </button>
            <button aria-label="Elemento siguiente" onClick={() => move(1)}>
              <ChevronDown size={25} />
            </button>
          </div>
        </div>
        <div className="feature-communication-module">
          <button
            className="feature-channel-button"
            aria-label="Canal anterior"
            onClick={() => changeChannel(-1)}
          >
            <ChevronLeft size={31} />
          </button>
          <button
            className="feature-hex feature-ptt"
            aria-pressed={!muted}
            aria-label={muted ? 'Activar PTT local' : 'Silenciar PTT local'}
            onClick={() => setMuted((value) => !value)}
          >
            {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
            <span>{muted ? 'PTT MUTE' : 'PTT LISTO'}</span>
            <small>{activeChannel ? `# ${activeChannel.name}` : 'SIN CANAL'}</small>
          </button>
          <div className="feature-channel-actions">
            <button
              className="feature-chat-button"
              aria-label="Abrir chat"
              onClick={() => (window.location.hash = '/chat')}
            >
              <MessageSquare size={19} />
            </button>
            <button
              className="feature-channel-button"
              aria-label="Canal siguiente"
              onClick={() => changeChannel(1)}
            >
              <ChevronRight size={31} />
            </button>
          </div>
        </div>
      </section>

      <nav className="feature-bottom-nav" aria-label="Navegación inferior">
        {[
          { id: 'tasks' as const, label: 'Inicio', icon: Home },
          { id: 'alerts' as const, label: 'Alertas', icon: CircleAlert },
          { id: 'map' as const, label: 'Map', icon: Map },
          { id: 'light' as const, label: 'Luz', icon: Lightbulb },
        ].map((item) => (
          <button
            key={item.id}
            className={view === item.id ? 'active' : ''}
            aria-pressed={view === item.id}
            onClick={() => setActiveView(item.id)}
          >
            <item.icon size={22} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {notice && (
        <div
          className={`feature-toast ${notice.error ? 'error' : ''}`}
          role={notice.error ? 'alert' : 'status'}
        >
          <span>{notice.message}</span>
          <button aria-label="Cerrar aviso" onClick={dismiss}>
            <X size={16} />
          </button>
        </div>
      )}

      {help && (
        <Modal title="Controles del staff" onClose={() => setHelp(false)}>
          <div className="help-content">
            <p>Usa las flechas laterales para recorrer los elementos del panel central.</p>
            <p>
              El control PTT es un indicador local de la demostración: no transmite audio ni
              solicita acceso al micrófono.
            </p>
            <button className="btn primary" onClick={() => setHelp(false)}>
              Entendido
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
