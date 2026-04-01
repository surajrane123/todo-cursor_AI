import { useMemo, useState, type FormEvent } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Priority, PriorityFilter, StatusFilter, Todo } from './types'
import { useTheme } from './useTheme'
import { useTodos } from './useTodos'
import './App.css'

const PRIORITY_ORDER: Priority[] = ['high', 'medium', 'low']

function priorityLabel(p: Priority) {
  return p.charAt(0).toUpperCase() + p.slice(1)
}

function filterTodos(
  todos: Todo[],
  status: StatusFilter,
  priority: PriorityFilter,
): Todo[] {
  return todos.filter((t) => {
    if (status === 'pending' && t.completed) return false
    if (status === 'complete' && !t.completed) return false
    if (priority !== 'all' && t.priority !== priority) return false
    return true
  })
}

function sortTodos(list: Todo[]): Todo[] {
  return [...list].sort((a, b) => {
    const pa = PRIORITY_ORDER.indexOf(a.priority)
    const pb = PRIORITY_ORDER.indexOf(b.priority)
    if (pa !== pb) return pa - pb
    return a.dueDate.localeCompare(b.dueDate)
  })
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { todos, addTodo, toggleTodo, deleteTodo, stats } = useTodos()
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')

  const filtered = useMemo(
    () => sortTodos(filterTodos(todos, statusFilter, priorityFilter)),
    [todos, statusFilter, priorityFilter],
  )

  const pieData = useMemo(
    () => [
      { name: 'Completed', value: stats.completed },
      { name: 'Pending', value: stats.pending },
    ],
    [stats.completed, stats.pending],
  )

  const chartColors =
    theme === 'dark'
      ? {
          completed: '#4ade80',
          pending: '#64748b',
          bar: '#a78bfa',
          grid: '#334155',
          text: '#94a3b8',
        }
      : {
          completed: '#16a34a',
          pending: '#cbd5e1',
          bar: '#6366f1',
          grid: '#e2e8f0',
          text: '#64748b',
        }

  const pieColors = [chartColors.completed, chartColors.pending]

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    addTodo(title, dueDate || new Date().toISOString().slice(0, 10), priority)
    setTitle('')
    setDueDate('')
    setPriority('medium')
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-title">Tasks</h1>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
        <p className="app-subtitle">
          Due dates, priorities, filters, and delivery insights.
        </p>
      </header>

      <section className="charts" aria-label="Statistics">
        <div className="chart-card">
          <h2 className="chart-title">Success ratio</h2>
          <p className="chart-caption">
            {stats.total === 0
              ? 'Add tasks to see completion share.'
              : `${stats.successRatio}% completed (${stats.completed} of ${stats.total})`}
          </p>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={pieColors[i]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [Number(value ?? 0), 'Tasks']}
                  contentStyle={{
                    background: theme === 'dark' ? '#1e293b' : '#fff',
                    border: `1px solid ${chartColors.grid}`,
                    borderRadius: 8,
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Tasks delivered</h2>
          <p className="chart-caption">
            Completed tasks per day (last 7 days)
          </p>
          <div className="chart-wrap chart-wrap--bar">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={stats.deliveryByDay}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={chartColors.grid}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: chartColors.text, fontSize: 11 }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: chartColors.text, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [Number(value ?? 0), 'Delivered']}
                  labelFormatter={(_, payload) =>
                    String(payload?.[0]?.payload?.date ?? '')
                  }
                  contentStyle={{
                    background: theme === 'dark' ? '#1e293b' : '#fff',
                    border: `1px solid ${chartColors.grid}`,
                    borderRadius: 8,
                  }}
                />
                <Bar
                  dataKey="delivered"
                  name="Delivered"
                  fill={chartColors.bar}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="input"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Task title"
        />
        <input
          type="date"
          className="input input--date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date"
        />
        <select
          className="select"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label="Priority"
        >
          {PRIORITY_ORDER.map((p) => (
            <option key={p} value={p}>
              {priorityLabel(p)}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn--primary">
          Add
        </button>
      </form>

      <div className="filters">
        <span className="filters-label">Status</span>
        <div className="filter-group" role="group" aria-label="Filter by status">
          {(
            [
              ['all', 'All'],
              ['pending', 'Pending'],
              ['complete', 'Complete'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={
                statusFilter === value ? 'chip chip--active' : 'chip'
              }
              onClick={() => setStatusFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="filters-label">Priority</span>
        <div
          className="filter-group"
          role="group"
          aria-label="Filter by priority"
        >
          {(
            [
              ['all', 'All'],
              ['high', 'High'],
              ['medium', 'Medium'],
              ['low', 'Low'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={
                priorityFilter === value ? 'chip chip--active' : 'chip'
              }
              onClick={() => setPriorityFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="todo-list">
        {filtered.length === 0 ? (
          <li className="todo-empty">No tasks match your filters.</li>
        ) : (
          filtered.map((t) => (
            <li
              key={t.id}
              className={`todo-item todo-item--${t.priority} ${t.completed ? 'todo-item--done' : ''}`}
            >
              <label className="todo-check">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTodo(t.id)}
                />
                <span className="todo-title">{t.title}</span>
              </label>
              <span className="todo-meta">
                <span className="todo-due">Due {t.dueDate}</span>
                <span className={`badge badge--${t.priority}`}>
                  {priorityLabel(t.priority)}
                </span>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => deleteTodo(t.id)}
                  aria-label={`Delete ${t.title}`}
                >
                  Delete
                </button>
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
