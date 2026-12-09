import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ClipboardList,
  Circle,
  Clock3,
  Filter,
  Flame,
  Moon,
  Pencil,
  Plus,
  Save,
  Search,
  ShieldAlert,
  Sun,
  Trash2,
  X
} from 'lucide-react';
import { authApi, tasksApi } from './api.js';
import LoginScreen from './LoginScreen.jsx';
import './styles.css';

const emptyForm = {
  title: '',
  description: '',
  priority: 'normal'
};

const defaultFilters = {
  status: '',
  priority: '',
  search: '',
  sort: 'createdAt',
  order: 'desc'
};

function readStoredTheme() {
  try {
    return window.localStorage.getItem('tasktrack-theme') === 'light' ? 'light' : 'dark';
  } catch (error) {
    console.error('Não foi possível ler o tema salvo.', error);
    return 'dark';
  }
}

function readStoredFilters(storageKey) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? 'null');

    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
      return defaultFilters;
    }

    return {
      status: ['', 'pending', 'completed'].includes(stored.status) ? stored.status : '',
      priority: ['', 'normal', 'urgent'].includes(stored.priority) ? stored.priority : '',
      search: typeof stored.search === 'string' ? stored.search.slice(0, 80) : '',
      sort: ['createdAt', 'updatedAt', 'title', 'status', 'priority'].includes(stored.sort)
        ? stored.sort
        : defaultFilters.sort,
      order: ['asc', 'desc'].includes(stored.order) ? stored.order : defaultFilters.order
    };
  } catch (error) {
    console.error('Não foi possível ler os filtros salvos.', error);
    return defaultFilters;
  }
}

function formatDate(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

function TaskDashboard({ user, demoMode, onLogout, onExitDemo, theme, setTheme }) {
  const filtersStorageKey = demoMode ? 'tasktrack-filters-demo' : `tasktrack-filters-${user.id}`;
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(() => readStoredFilters(filtersStorageKey));
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [editingForm, setEditingForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const completedCount = useMemo(
    () => tasks.filter((task) => task.status === 'completed').length,
    [tasks]
  );
  const urgentCount = useMemo(
    () => tasks.filter((task) => task.priority === 'urgent').length,
    [tasks]
  );
  const pendingCount = tasks.length - completedCount;

  useEffect(() => {
    try {
      window.localStorage.setItem(filtersStorageKey, JSON.stringify(filters));
    } catch (storageError) {
      console.error('Não foi possível salvar os filtros.', storageError);
      setError('Não foi possível salvar os filtros neste navegador.');
    }
  }, [filters, filtersStorageKey]);

  async function loadTasks(nextFilters = filters) {
    try {
      setError('');
      setLoading(true);
      const data = demoMode
        ? await tasksApi.demoList(nextFilters)
        : await tasksApi.list(nextFilters);
      setTasks(data);
      setLoadError(false);
    } catch (apiError) {
      setError(apiError.message);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadTasks(filters);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [filters]);

  async function handleCreate(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError('Informe o título da tarefa.');
      return;
    }

    if (form.description.trim().length > 500) {
      setError('A descrição deve ter no máximo 500 caracteres.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await tasksApi.create({
        ...form,
        status: 'pending'
      });
      setForm(emptyForm);
      await loadTasks(filters);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function startEditing(task) {
    setEditingId(task.id);
    setEditingForm({
      title: task.title,
      description: task.description ?? '',
      priority: task.priority ?? 'normal'
    });
  }

  async function saveEditing(id) {
    if (!editingForm.title.trim()) {
      setError('Informe o título da tarefa.');
      return;
    }

    if (editingForm.description.trim().length > 500) {
      setError('A descrição deve ter no máximo 500 caracteres.');
      return;
    }

    try {
      setError('');
      await tasksApi.update(id, editingForm);
      setEditingId(null);
      await loadTasks(filters);
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  async function toggleStatus(task) {
    const status = task.status === 'completed' ? 'pending' : 'completed';

    try {
      setError('');
      await tasksApi.update(task.id, { status });
      await loadTasks(filters);
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  async function removeTask(id) {
    try {
      setError('');
      await tasksApi.remove(id);
      await loadTasks(filters);
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  function updateFilter(name, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value
    }));
  }

  function clearFilters() {
    setFilters(defaultFilters);
  }

  async function handleLogout() {
    try {
      await onLogout();
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  return (
    <main className={`app-shell ${demoMode ? 'demo-mode' : ''}`}>
      <section className="workspace">
        <header className="page-header">
          <div>
            <span className="eyebrow">TaskTrack</span>
            <h1>{demoMode ? 'Demonstração pública' : 'Minhas tarefas'}</h1>
            <p className="header-copy">
              {demoMode
                ? 'Explore o TaskTrack com uma lista de exemplo em modo somente leitura.'
                : 'Organize suas tarefas e acompanhe suas prioridades em um só lugar.'}
            </p>
          </div>

          <div className="header-actions">
            {demoMode ? (
              <button className="secondary-button" onClick={onExitDemo} type="button">
                Voltar ao login
              </button>
            ) : (
              <>
                <span className="account-email">{user.email}</span>
                <button className="secondary-button" onClick={handleLogout} type="button">
                  Sair
                </button>
              </>
            )}
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </header>

        <aside className={`demo-notice ${demoMode ? 'demo-mode-notice' : ''}`} role="note">
          <ShieldAlert size={18} aria-hidden="true" />
          <span>
            {demoMode
              ? 'Modo visitante: esta lista é compartilhada e somente para leitura. Entre ou crie uma conta para gerenciar suas próprias tarefas.'
              : 'Suas tarefas são privadas e ficam vinculadas à sua conta.'}
          </span>
        </aside>

        <section className="stats-grid" aria-label="Resumo das tarefas">
          <div className="stat-card">
            <ClipboardList size={21} aria-hidden="true" />
            <span>Total</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="stat-card">
            <Clock3 size={21} aria-hidden="true" />
            <span>Pendentes</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className="stat-card">
            <Check size={21} aria-hidden="true" />
            <span>Concluídas</span>
            <strong>{completedCount}</strong>
          </div>
          <div className="stat-card urgent-stat">
            <Flame size={21} aria-hidden="true" />
            <span>Urgentes</span>
            <strong>{urgentCount}</strong>
          </div>
        </section>

        <section className={`control-grid ${demoMode ? 'demo-mode' : ''}`}>
          {!demoMode && (
            <form className="task-form" onSubmit={handleCreate}>
            <div className="form-heading">
              <h2>Nova tarefa</h2>
              <span>{form.description.length}/500</span>
            </div>
            <div className="field-group">
              <label htmlFor="title">Título</label>
              <input
                id="title"
                type="text"
                value={form.title}
                maxLength={120}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="Ex.: Revisar documentação"
              />
            </div>
            <div className="field-group">
              <label htmlFor="description">Descrição</label>
              <textarea
                id="description"
                value={form.description}
                maxLength={500}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Detalhes opcionais"
                rows="3"
              />
            </div>
            <label className="urgent-toggle">
              <input
                type="checkbox"
                checked={form.priority === 'urgent'}
                onChange={(event) =>
                  setForm({ ...form, priority: event.target.checked ? 'urgent' : 'normal' })
                }
              />
              <span>
                <Flame size={17} aria-hidden="true" />
                Marcar como urgente
              </span>
            </label>
            <button className="primary-button" type="submit" disabled={submitting}>
              <Plus size={18} aria-hidden="true" />
              {submitting ? 'Criando...' : 'Criar tarefa'}
            </button>
            </form>
          )}

          <section className="filters-panel" aria-label="Filtros de tarefas">
            <div className="form-heading">
              <h2>Filtros</h2>
              <button className="text-button" type="button" onClick={clearFilters}>
                Limpar
              </button>
            </div>
            <div className="field-group search-field">
              <label htmlFor="search">Buscar</label>
              <div className="input-with-icon">
                <Search size={17} aria-hidden="true" />
                <input
                  id="search"
                  type="search"
                  value={filters.search}
                  maxLength={80}
                  onChange={(event) => updateFilter('search', event.target.value)}
                  placeholder="Título ou descrição"
                />
              </div>
            </div>

            <div className="field-group two-columns">
              <div>
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  value={filters.status}
                  onChange={(event) => updateFilter('status', event.target.value)}
                >
                  <option value="">Todos</option>
                  <option value="pending">Pendentes</option>
                  <option value="completed">Concluídas</option>
                </select>
              </div>

              <div>
                <label htmlFor="priority">Prioridade</label>
                <select
                  id="priority"
                  value={filters.priority}
                  onChange={(event) => updateFilter('priority', event.target.value)}
                >
                  <option value="">Todas</option>
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>
            </div>

            <div className="field-group two-columns">
              <div>
                <label htmlFor="sort">Ordenar por</label>
                <select
                  id="sort"
                  value={filters.sort}
                  onChange={(event) => updateFilter('sort', event.target.value)}
                >
                  <option value="createdAt">Criação</option>
                  <option value="updatedAt">Atualização</option>
                  <option value="title">Título</option>
                  <option value="status">Status</option>
                  <option value="priority">Prioridade</option>
                </select>
              </div>

              <div>
                <label htmlFor="order">Direção</label>
                <select
                  id="order"
                  value={filters.order}
                  onChange={(event) => updateFilter('order', event.target.value)}
                >
                  <option value="desc">Decrescente</option>
                  <option value="asc">Crescente</option>
                </select>
              </div>
            </div>
            <div className="filter-chip">
              <Filter size={16} aria-hidden="true" />
              <span>{loading ? 'Atualizando lista' : `${tasks.length} resultado(s)`}</span>
            </div>
          </section>
        </section>

        {error && <p className="message error">{error}</p>}

        <section className="tasks-area" aria-label="Lista de tarefas">
          {loading ? (
            <p className="message">Carregando tarefas...</p>
          ) : loadError ? (
            <div className="empty-state">
              <ShieldAlert size={30} aria-hidden="true" />
              <h2>Não foi possível carregar as tarefas</h2>
              <p>Verifique a conexão com a API e tente novamente.</p>
              <button
                className="text-button"
                type="button"
                onClick={() => loadTasks(filters)}
              >
                Tentar novamente
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={30} aria-hidden="true" />
              <h2>
                {filters.search || filters.status || filters.priority
                  ? 'Nada por aqui'
                  : 'Sua lista está pronta'}
              </h2>
              <p>
                {filters.search || filters.status || filters.priority
                  ? 'Nenhuma tarefa corresponde aos filtros atuais. Ajuste ou limpe os filtros para ver outras tarefas.'
                  : demoMode
                    ? 'Ainda não há tarefas de exemplo disponíveis. Entre ou crie uma conta para começar sua lista privada.'
                    : 'Sua lista ainda está vazia. Crie uma tarefa para começar a organizar seu dia.'}
              </p>
              {(filters.search || filters.status || filters.priority) && (
                <button className="text-button" type="button" onClick={clearFilters}>
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => {
                const isEditing = editingId === task.id;
                const isCompleted = task.status === 'completed';
                const isUrgent = task.priority === 'urgent';

                return (
                  <li
                    className={[
                      'task-item',
                      isCompleted ? 'completed' : '',
                      isUrgent ? 'urgent' : ''
                    ].join(' ')}
                    key={task.id}
                  >
                    {!demoMode && (
                      <button
                        className="icon-button status-button"
                        type="button"
                        onClick={() => toggleStatus(task)}
                        title={isCompleted ? 'Marcar como pendente' : 'Marcar como concluída'}
                        aria-label={isCompleted ? 'Marcar como pendente' : 'Marcar como concluída'}
                      >
                        {isCompleted ? <Check size={19} /> : <Circle size={19} />}
                      </button>
                    )}

                    <div className="task-content">
                      {isEditing && !demoMode ? (
                        <div className="edit-fields">
                          <input
                            value={editingForm.title}
                            maxLength={120}
                            onChange={(event) =>
                              setEditingForm({ ...editingForm, title: event.target.value })
                            }
                          />
                          <textarea
                            value={editingForm.description}
                            maxLength={500}
                            rows="2"
                            onChange={(event) =>
                              setEditingForm({ ...editingForm, description: event.target.value })
                            }
                          />
                          <label className="urgent-toggle compact">
                            <input
                              type="checkbox"
                              checked={editingForm.priority === 'urgent'}
                              onChange={(event) =>
                                setEditingForm({
                                  ...editingForm,
                                  priority: event.target.checked ? 'urgent' : 'normal'
                                })
                              }
                            />
                            <span>
                              <Flame size={16} aria-hidden="true" />
                              Urgente
                            </span>
                          </label>
                        </div>
                      ) : (
                        <>
                          <div className="task-title-row">
                            <h2>{task.title}</h2>
                            {isUrgent && (
                              <span className="urgent-badge">
                                <Flame size={14} aria-hidden="true" />
                                Urgente
                              </span>
                            )}
                          </div>
                          {task.description && <p>{task.description}</p>}
                          <div className="task-meta">
                            <span className={isCompleted ? 'status-badge done' : 'status-badge'}>
                              {isCompleted ? 'Concluída' : 'Pendente'}
                            </span>
                            <span>Atualizada em {formatDate(task.updatedAt)}</span>
                          </div>
                        </>
                      )}
                    </div>

                    {!demoMode && (
                      <div className="task-actions">
                        {isEditing ? (
                        <>
                          <button
                            className="icon-button"
                            type="button"
                            onClick={() => saveEditing(task.id)}
                            title="Salvar edição"
                            aria-label="Salvar edição"
                          >
                            <Save size={18} />
                          </button>
                          <button
                            className="icon-button"
                            type="button"
                            onClick={() => setEditingId(null)}
                            title="Cancelar edição"
                            aria-label="Cancelar edição"
                          >
                            <X size={18} />
                          </button>
                        </>
                        ) : (
                        <>
                          <button
                            className="icon-button"
                            type="button"
                            onClick={() => startEditing(task)}
                            title="Editar tarefa"
                            aria-label="Editar tarefa"
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            className="icon-button danger"
                            type="button"
                            onClick={() => removeTask(task.id)}
                            title="Excluir tarefa"
                            aria-label="Excluir tarefa"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('tasktrack-theme', theme);
    } catch (storageError) {
      console.error('Não foi possível salvar o tema.', storageError);
      setAuthError('Não foi possível salvar a preferência de tema neste navegador.');
    }
  }, [theme]);

  useEffect(() => {
    let active = true;

    authApi.me()
      .then(({ user: sessionUser }) => {
        if (active) {
          setUser(sessionUser);
        }
      })
      .catch((sessionError) => {
        if (active && sessionError.status !== 401) {
          setAuthError(sessionError.message);
        }
      })
      .finally(() => {
        if (active) {
          setAuthChecked(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function authenticate(mode, credentials) {
    const response = mode === 'register'
      ? await authApi.register(credentials)
      : await authApi.login(credentials);
    setUser(response.user);
    setAuthError('');
    setDemoMode(false);
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
    setDemoMode(false);
  }

  if (!authChecked) {
    return <div className="auth-loading" role="status">Verificando sua sessão...</div>;
  }

  if (!user && !demoMode) {
    return (
      <LoginScreen
        initialError={authError}
        onAuthenticate={authenticate}
        onDemo={() => setDemoMode(true)}
      />
    );
  }

  return (
    <TaskDashboard
      demoMode={demoMode}
      onExitDemo={() => setDemoMode(false)}
      onLogout={logout}
      setTheme={setTheme}
      theme={theme}
      user={user}
    />
  );
}
