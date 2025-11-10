import { useState, useEffect } from 'react'
import { Card, CardContent, Button, Checkbox, Input } from '@/components/ui'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useTodos, useUpdateTodo, useDeleteTodo } from '../api'
import type { Todo } from '../types'
import { Plus, Pencil, Trash2, Search, GripVertical, Check, X } from 'lucide-react'
import { TodoFormDialog } from '../components/TodoFormDialog'
import { PersePagination, FacetedFilter } from '@/shared/components'
import { useConfirmDialog } from '@/shared/hooks'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  ColumnDef,
  flexRender,
  SortingState,
  ColumnFiltersState,
  Row,
} from '@tanstack/react-table'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'

// DraggableRow component for sortable table rows
interface DraggableRowProps {
  row: Row<Todo>
  children: React.ReactNode
}

function DraggableRow({ row, children }: DraggableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.original.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      data-state={row.getIsSelected() && 'selected'}
      className={isDragging ? 'relative z-50' : ''}
    >
      <TableCell className="w-12">
        <button
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>
      {children}
    </TableRow>
  )
}

// Manage page with todo CRUD operations using TanStack Table
export default function ManagePage() {
  const { data: todos = [], isLoading } = useTodos()
  const updateTodo = useUpdateTodo()
  const deleteTodo = useDeleteTodo()
  const { confirm } = useConfirmDialog()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [orderedTodos, setOrderedTodos] = useState<Todo[]>([])
  const [rowSelection, setRowSelection] = useState({})

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo)
    setIsDialogOpen(true)
  }

  const handleToggleComplete = async (todo: Todo) => {
    await updateTodo.mutateAsync({
      id: todo.id,
      data: { completed: !todo.completed },
    })
  }

  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: 'Delete Todo',
      description: 'Are you sure you want to delete this todo? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'destructive',
    })
    
    if (confirmed) {
      await deleteTodo.mutateAsync(id)
    }
  }

  const handleSuccess = () => {
    setIsDialogOpen(false)
    setEditingTodo(null)
  }

  const handleOpenDialog = () => {
    setEditingTodo(null)
    setIsDialogOpen(true)
  }

  // Initialize ordered todos when data loads
  useEffect(() => {
    if (todos.length > 0 && orderedTodos.length === 0) {
      setOrderedTodos(todos)
    }
  }, [todos, orderedTodos.length])

  // Update ordered todos when todos change
  useEffect(() => {
    if (todos.length > 0 && orderedTodos.length > 0) {
      // Preserve order, update existing todos, add new ones, and remove deleted ones
      setOrderedTodos(current => {
        const todosMap = new Map(todos.map(t => [t.id, t]))
        const existingIds = new Set(current.map(t => t.id))
        const newTodos = todos.filter(t => !existingIds.has(t.id))
        
        // Update existing todos with latest data and filter out deleted ones
        const updated = current
          .filter(t => todosMap.has(t.id))
          .map(t => todosMap.get(t.id)!)
        
        return newTodos.length > 0 ? [...updated, ...newTodos] : updated
      })
    }
  }, [todos, orderedTodos.length])

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setOrderedTodos((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const columns: ColumnDef<Todo>[] = [
    {
      id: 'drag-handle',
      header: '',
      cell: () => null, // Rendered in DraggableRow
    },
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => <div className="w-12">{row.getValue('id')}</div>,
    },
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => <div>{row.getValue('title')}</div>,
    },
    {
      accessorKey: 'completed',
      header: 'Status',
      cell: ({ row }) => {
        const completed = row.getValue('completed') as boolean
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              completed
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
            }`}
          >
            {completed ? 'Completed' : 'Pending'}
          </span>
        )
      },
      filterFn: (row, id, value) => {
        const completed = row.getValue(id) as boolean
        return value.includes(String(completed))
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleToggleComplete(row.original)}
            title={row.original.completed ? 'Mark as pending' : 'Mark as completed'}
          >
            {row.original.completed ? (
              <X className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const table = useReactTable({
    data: orderedTodos.length > 0 ? orderedTodos : todos,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
  })

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
             Manage Todos
            </h2>
            <p className="text-muted-foreground mt-1">
              Create,edit, and manage your tasks
            </p>
          {/* <h1 className="text-3xl font-bold">Manage Todos</h1>
          <p className="text-gray-600 mt-2">Create, edit, and manage your tasks</p> */}
        </div>
        <Button onClick={handleOpenDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Add Todo
        </Button>
      </div>

      <TodoFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingTodo={editingTodo}
        onSuccess={handleSuccess}
      />

      {isLoading ? (
        <div>Loading todos...</div>
      ) : todos.length > 0 ? (
        <>
          <div className="flex items-center gap-2 mb-4">
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter by todo name..."
                value={(table.getColumn('title')?.getFilterValue() as string) ?? ''}
                onChange={(event) =>
                  table.getColumn('title')?.setFilterValue(event.target.value)
                }
                className="pl-9"
              />
            </div>
            {table.getColumn('completed') && (
              <FacetedFilter
                column={table.getColumn('completed')}
                title="Status"
                options={[
                  { label: 'Completed', value: 'true' },
                  { label: 'Pending', value: 'false' },
                ]}
              />
            )}
          </div>
          <div className="rounded-md border">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              modifiers={[restrictToVerticalAxis]}
            >
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  <SortableContext
                    items={table.getRowModel().rows.map((row) => row.original.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row) => (
                        <DraggableRow key={row.original.id} row={row}>
                          {row.getVisibleCells().map((cell) => {
                            // Skip the drag handle cell as it's rendered in DraggableRow
                            if (cell.column.id === 'drag-handle') return null
                            return (
                              <TableCell key={cell.id}>
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </TableCell>
                            )
                          })}
                        </DraggableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center"
                        >
                          No results.
                        </TableCell>
                      </TableRow>
                    )}
                  </SortableContext>
                </TableBody>
              </Table>
            </DndContext>
          </div>
          <PersePagination
            currentPage={table.getState().pagination.pageIndex + 1}
            totalPages={table.getPageCount()}
            onPageChange={table.setPageIndex}
            onPreviousPage={() => table.previousPage()}
            onNextPage={() => table.nextPage()}
            canPreviousPage={table.getCanPreviousPage()}
            canNextPage={table.getCanNextPage()}
            className="mt-4 justify-end"
          />
        </>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-600">No todos yet. Create your first todo to get started!</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
