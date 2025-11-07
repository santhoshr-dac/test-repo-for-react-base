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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
  PaginationEllipsis,
} from '@/components/ui/pagination'
import { useTodos, useUpdateTodo, useDeleteTodo } from '../api'
import type { Todo } from '../types'
import { Plus, Pencil, Trash2, Search, GripVertical } from 'lucide-react'
import { TodoFormDialog } from '../components/TodoFormDialog'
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

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [orderedTodos, setOrderedTodos] = useState<Todo[]>([])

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
    if (confirm('Are you sure you want to delete this todo?')) {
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
      // Preserve order for existing todos, add new ones at the end
      setOrderedTodos(current => {
        const existingIds = new Set(current.map(t => t.id))
        const newTodos = todos.filter(t => !existingIds.has(t.id))
        
        // Remove deleted todos and add new ones
        const currentIds = new Set(todos.map(t => t.id))
        const filtered = current.filter(t => currentIds.has(t.id))
        
        return newTodos.length > 0 ? [...filtered, ...newTodos] : filtered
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
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => <div className="w-12">{row.getValue('id')}</div>,
    },
    {
      accessorKey: 'completed',
      header: 'Status',
      cell: ({ row }) => (
        <Checkbox
          checked={row.getValue('completed')}
          onCheckedChange={() => handleToggleComplete(row.original)}
          aria-label="Toggle complete"
        />
      ),
    },
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => (
        <div className={row.getValue('completed') ? 'line-through text-muted-foreground' : ''}>
          {row.getValue('title')}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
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
    state: {
      sorting,
      columnFilters,
    },
  })

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Todos</h1>
          <p className="text-gray-600 mt-2">Create, edit, and manage your tasks</p>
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
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="relative flex-1">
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
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => table.previousPage()}
                    className={
                      !table.getCanPreviousPage()
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
                {(() => {
                  const currentPage = table.getState().pagination.pageIndex + 1
                  const totalPages = table.getPageCount()
                  const pages = []

                  if (totalPages <= 7) {
                    // Show all pages if 7 or fewer
                    for (let i = 1; i <= totalPages; i++) {
                      pages.push(
                        <PaginationItem key={i}>
                          <PaginationLink
                            onClick={() => table.setPageIndex(i - 1)}
                            isActive={currentPage === i}
                            className="cursor-pointer"
                            size="icon"
                          >
                            {i}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    }
                  } else {
                    // Show first page
                    pages.push(
                      <PaginationItem key={1}>
                        <PaginationLink
                          onClick={() => table.setPageIndex(0)}
                          isActive={currentPage === 1}
                          className="cursor-pointer"
                          size="icon"
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>
                    )

                    // Show ellipsis or page 2
                    if (currentPage > 3) {
                      pages.push(
                        <PaginationItem key="ellipsis-1">
                          <PaginationEllipsis />
                        </PaginationItem>
                      )
                    } else if (totalPages > 1) {
                      pages.push(
                        <PaginationItem key={2}>
                          <PaginationLink
                            onClick={() => table.setPageIndex(1)}
                            isActive={currentPage === 2}
                            className="cursor-pointer"
                            size="icon"
                          >
                            2
                          </PaginationLink>
                        </PaginationItem>
                      )
                    }

                    // Show middle pages
                    const start = Math.max(2, currentPage - 1)
                    const end = Math.min(totalPages - 1, currentPage + 1)
                    for (let i = start; i <= end; i++) {
                      if (i !== 1 && i !== totalPages) {
                        pages.push(
                          <PaginationItem key={i}>
                            <PaginationLink
                              onClick={() => table.setPageIndex(i - 1)}
                              isActive={currentPage === i}
                              className="cursor-pointer"
                              size="icon"
                            >
                              {i}
                            </PaginationLink>
                          </PaginationItem>
                        )
                      }
                    }

                    // Show ellipsis or second to last page
                    if (currentPage < totalPages - 2) {
                      pages.push(
                        <PaginationItem key="ellipsis-2">
                          <PaginationEllipsis />
                        </PaginationItem>
                      )
                    } else if (totalPages > 2 && currentPage !== totalPages - 1) {
                      pages.push(
                        <PaginationItem key={totalPages - 1}>
                          <PaginationLink
                            onClick={() => table.setPageIndex(totalPages - 2)}
                            isActive={currentPage === totalPages - 1}
                            className="cursor-pointer"
                            size="icon"
                          >
                            {totalPages - 1}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    }

                    // Show last page
                    if (totalPages > 1) {
                      pages.push(
                        <PaginationItem key={totalPages}>
                          <PaginationLink
                            onClick={() => table.setPageIndex(totalPages - 1)}
                            isActive={currentPage === totalPages}
                            className="cursor-pointer"
                            size="icon"
                          >
                            {totalPages}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    }
                  }

                  return pages
                })()}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => table.nextPage()}
                    className={
                      !table.getCanNextPage()
                        ? 'pointer-events-none opacity-50'
                        : 'cursor-pointer'
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardContent>
        </Card>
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
