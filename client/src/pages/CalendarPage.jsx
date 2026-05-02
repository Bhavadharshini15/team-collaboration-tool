import { useEffect, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import useTaskStore from '../store/taskStore';
import useProjectStore from '../store/projectStore';
import { PageLoader } from '../components/ui/Spinner';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

export default function CalendarPage() {
  const { tasks, fetchTasks, loading } = useTaskStore();
  const { activeProject } = useProjectStore();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchTasks(activeProject?.id);
  }, [activeProject, fetchTasks]);

  useEffect(() => {
    // Map tasks to calendar events
    const mappedEvents = tasks
      .filter((t) => t.due_date)
      .map((t) => ({
        id: t.id,
        title: t.title,
        start: new Date(t.due_date),
        end: new Date(t.due_date),
        allDay: true,
        resource: t,
      }));
    setEvents(mappedEvents);
  }, [tasks]);

  const EventComponent = ({ event }) => {
    const task = event.resource;
    const isDone = task.status === 'done';
    
    return (
      <div style={{
        padding: '2px 6px',
        background: isDone ? 'var(--accent-green)' : 'var(--accent)',
        color: '#fff',
        borderRadius: '4px',
        fontSize: '0.75rem',
        fontWeight: 600,
        opacity: isDone ? 0.7 : 1,
        textDecoration: isDone ? 'line-through' : 'none',
      }}>
        {event.title}
      </div>
    );
  };

  if (loading && tasks.length === 0) return <PageLoader />;

  return (
    <div style={{ padding: '24px 32px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>Calendar</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          {activeProject ? `Due dates for ${activeProject.name}` : 'All your upcoming task deadlines'}
        </p>
      </div>

      <div className="glass-card" style={{ flex: 1, padding: 24, minHeight: 600 }}>
        <style>
          {`
            /* Customizing react-big-calendar to fit the theme */
            .rbc-calendar { font-family: var(--font); color: var(--text-primary); }
            .rbc-header { padding: 12px 0; font-weight: 600; font-size: 0.875rem; border-bottom: 1px solid var(--border) !important; border-left: 1px solid var(--border) !important; }
            .rbc-month-view { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: var(--bg-secondary); }
            .rbc-day-bg { border-left: 1px solid var(--border) !important; }
            .rbc-month-row { border-top: 1px solid var(--border) !important; }
            .rbc-off-range-bg { background: var(--bg-primary); }
            .rbc-today { background: var(--bg-hover); }
            .rbc-event { background: transparent !important; padding: 0 !important; }
            .rbc-button-link { color: var(--text-primary) !important; font-weight: 500; }
            .rbc-toolbar button {
              color: var(--text-primary); border: 1px solid var(--border); background: var(--bg-secondary);
              border-radius: var(--radius-sm); padding: 6px 12px; font-weight: 500; font-size: 0.875rem;
            }
            .rbc-toolbar button:hover { background: var(--bg-hover); }
            .rbc-toolbar button.rbc-active { background: var(--accent); color: white; border-color: var(--accent); }
          `}
        </style>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          views={['month', 'week', 'day']}
          components={{
            event: EventComponent,
          }}
          tooltipAccessor={(e) => `${e.title}\nStatus: ${e.resource.status}`}
        />
      </div>
    </div>
  );
}
