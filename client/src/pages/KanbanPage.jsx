import { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Plus, MoreHorizontal, Calendar, Clock } from 'lucide-react';
import useTaskStore from '../store/taskStore';
import useProjectStore from '../store/projectStore';
import { PriorityBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Spinner';
import Avatar from '../components/ui/Avatar';

const columns = [
  { id: 'todo', title: 'To Do', color: '#94a3b8' },
  { id: 'in_progress', title: 'In Progress', color: 'var(--accent)' },
  { id: 'done', title: 'Done', color: 'var(--accent-green)' },
];

export default function KanbanPage() {
  const { tasks, fetchTasks, loading, updateTaskStatus } = useTaskStore();
  const { activeProject } = useProjectStore();
  
  // Local state for immediate dnd UI updates
  const [boardData, setBoardData] = useState({ todo: [], in_progress: [], done: [] });

  useEffect(() => {
    fetchTasks(activeProject?.id);
  }, [activeProject, fetchTasks]);

  useEffect(() => {
    // Group tasks by status
    const grouped = { todo: [], in_progress: [], done: [] };
    tasks.forEach((t) => {
      if (grouped[t.status]) grouped[t.status].push(t);
      else grouped.todo.push(t); // fallback
    });
    // Sort by priority (high > medium > low) simply by assigning weight
    const weight = { high: 3, medium: 2, low: 1 };
    Object.keys(grouped).forEach(k => {
      grouped[k].sort((a, b) => weight[b.priority] - weight[a.priority]);
    });
    setBoardData(grouped);
  }, [tasks]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const sourceCol = [...boardData[source.droppableId]];
    const destCol = [...boardData[destination.droppableId]];
    const [movedTask] = sourceCol.splice(source.index, 1);
    
    movedTask.status = destination.droppableId;
    destCol.splice(destination.index, 0, movedTask);

    // Optimistic UI update
    setBoardData({
      ...boardData,
      [source.droppableId]: sourceCol,
      [destination.droppableId]: destCol,
    });

    try {
      await updateTaskStatus(draggableId, destination.droppableId);
    } catch (error) {
      // Re-fetch to sync with server if failed
      fetchTasks(activeProject?.id);
    }
  };

  if (loading && tasks.length === 0) return <PageLoader />;

  return (
    <div style={{ padding: '24px 32px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>Kanban Board</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {activeProject ? `Viewing ${activeProject.name}` : 'All your tasks across projects'}
          </p>
        </div>
        <button className="btn btn-primary"><Plus size={16} /> New Task</button>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowX: 'auto', paddingBottom: 16 }}>
        <DragDropContext onDragEnd={onDragEnd}>
          <div style={{ display: 'flex', gap: 24, height: '100%', minWidth: 900 }}>
            {columns.map((col) => (
              <div key={col.id} style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)',
                padding: '16px 12px', border: '1px solid var(--border)',
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0 8px 16px', marginBottom: 8, borderBottom: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }} />
                    <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{col.title}</h3>
                    <span style={{
                      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                      padding: '2px 8px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 600
                    }}>
                      {boardData[col.id]?.length || 0}
                    </span>
                  </div>
                  <button className="btn btn-icon btn-ghost" style={{ padding: 4 }}><MoreHorizontal size={16} /></button>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        flex: 1, overflowY: 'auto', padding: '0 4px',
                        background: snapshot.isDraggingOver ? 'var(--bg-hover)' : 'transparent',
                        transition: 'background var(--transition)',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      {boardData[col.id]?.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="glass-card"
                              style={{
                                padding: 16, marginBottom: 12, cursor: 'grab',
                                background: 'var(--bg-secondary)',
                                transform: snapshot.isDragging ? provided.draggableProps.style.transform : 'none',
                                ...(provided.draggableProps.style),
                                boxShadow: snapshot.isDragging ? '0 12px 32px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.02)',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                <PriorityBadge priority={task.priority} />
                                {task.project_id && !activeProject && (
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Project Task</span>
                                )}
                              </div>
                              <h4 style={{ fontWeight: 600, fontSize: '0.9375rem', lineHeight: 1.3, marginBottom: 12 }}>{task.title}</h4>
                              
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                                  {task.due_date && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: new Date(task.due_date) < new Date() ? 'var(--accent-red)' : 'inherit' }}>
                                      <Calendar size={14} />
                                      {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </div>
                                  )}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Clock size={14} /> 2
                                  </div>
                                </div>
                                <Avatar user={{ name: task.assignee_id ? 'Assignee' : 'Unassigned' }} size={24} />
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
