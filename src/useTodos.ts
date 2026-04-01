import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Priority, Todo } from './types'

const STORAGE_KEY = 'todo-app-todos'

function load(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.map((t) => ({
      id: String((t as Todo).id),
      title: String((t as Todo).title ?? ''),
      dueDate: String((t as Todo).dueDate ?? ''),
      priority: (['high', 'medium', 'low'].includes((t as Todo).priority)
        ? (t as Todo).priority
        : 'medium') as Priority,
      completed: Boolean((t as Todo).completed),
      completedAt:
        (t as Todo).completedAt != null
          ? String((t as Todo).completedAt)
          : null,
    }))
  } catch {
    return []
  }
}

function save(todos: Todo[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    /* ignore */
  }
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(load)

  useEffect(() => {
    save(todos)
  }, [todos])

  const addTodo = useCallback(
    (title: string, dueDate: string, priority: Priority) => {
      const trimmed = title.trim()
      if (!trimmed) return
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`
      setTodos((prev) => [
        ...prev,
        {
          id,
          title: trimmed,
          dueDate,
          priority,
          completed: false,
          completedAt: null,
        },
      ])
    },
    [],
  )

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const nextCompleted = !t.completed
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        }
      }),
    )
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const stats = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((t) => t.completed).length
    const pending = total - completed
    const successRatio = total === 0 ? 0 : Math.round((completed / total) * 100)

    const now = new Date()
    const days: { date: string; label: string; delivered: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
      days.push({ date: key, label, delivered: 0 })
    }

    for (const t of todos) {
      if (!t.completed || !t.completedAt) continue
      const day = t.completedAt.slice(0, 10)
      const row = days.find((x) => x.date === day)
      if (row) row.delivered += 1
    }

    return { total, completed, pending, successRatio, deliveryByDay: days }
  }, [todos])

  return { todos, addTodo, toggleTodo, deleteTodo, stats }
}
