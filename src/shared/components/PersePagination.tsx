import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
  PaginationEllipsis,
} from '@/components/ui/pagination'

interface PersePaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  onPreviousPage: () => void
  onNextPage: () => void
  canPreviousPage: boolean
  canNextPage: boolean
  className?: string
}

export function PersePagination({
  currentPage,
  totalPages,
  onPageChange,
  onPreviousPage,
  onNextPage,
  canPreviousPage,
  canNextPage,
  className,
}: PersePaginationProps) {
  const renderPageNumbers = () => {
    const pages = []

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => onPageChange(i - 1)}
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
            onClick={() => onPageChange(0)}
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
              onClick={() => onPageChange(1)}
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
                onClick={() => onPageChange(i - 1)}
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
              onClick={() => onPageChange(totalPages - 2)}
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
              onClick={() => onPageChange(totalPages - 1)}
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
  }

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={onPreviousPage}
            className={
              !canPreviousPage
                ? 'pointer-events-none opacity-50'
                : 'cursor-pointer'
            }
          />
        </PaginationItem>
        {renderPageNumbers()}
        <PaginationItem>
          <PaginationNext
            onClick={onNextPage}
            className={
              !canNextPage ? 'pointer-events-none opacity-50' : 'cursor-pointer'
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
