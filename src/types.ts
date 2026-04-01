export type Priority = 'high' | 'medium' | 'low'

export type StatusFilter = 'all' | 'pending' | 'complete'

export type PriorityFilter = 'all' | Priority

export type Todo = {
  id: string
  title: string
  dueDate: string
  priority: Priority
  completed: boolean
  /** ISO timestamp when marked complete (for delivery stats) */
  completedAt: string | null
}
