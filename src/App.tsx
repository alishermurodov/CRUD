// App.tsx

import { useEffect, useMemo, useState } from "react";

import Header from "./shared/ui/header/Header";
import { Filters } from "./shared/ui/filters/Filters";
import { Tasks } from "./shared/ui/tasks/Tasks";
import { LoadingSk } from "./shared/ui/loading/LoadingSk";

import { Button } from "./components/ui/button";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useLazyGetTasksQuery } from "./features/tasks/taskApi";
import { useAppSelector } from "./shared/hooks/redux";
import { ToastContainer } from "react-toastify";

const LIMIT = 12;

function App() {
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [completedFilter, setCompletedFilter] = useState<boolean | null>(null);

  const [filters, setFilters] = useState({
    limit: 1000,
    skip: 0,
  });

  const [getTasks, { isLoading, isError, error }] = useLazyGetTasksQuery();

  // store
  const items = useAppSelector((state) => state.tasks.items);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, completedFilter]);

  useEffect(() => {
    getTasks(filters);
  }, []);

  // front filter
  const filteredTasks = useMemo(() => {
    let result = [...items];

    // search
    if (debouncedSearch.trim()) {
      result = result.filter((task) =>
        task.todo.toLowerCase().includes(debouncedSearch.toLowerCase()),
      );
    }

    if (completedFilter !== null) {
      result = result.filter((task) => task.completed === completedFilter);
    }

    return result;
  }, [items, debouncedSearch, completedFilter]);

  const totalPages = Math.ceil(filteredTasks.length / LIMIT);

  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * LIMIT;
    const end = start + LIMIT;

    return filteredTasks.slice(start, end);
  }, [filteredTasks, currentPage]);

  useEffect(() => {
    const handleOnline = () => {
      getTasks(filters);
    };

    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [filters]);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const renderPageNumbers = () => {
    const pageNumbers = [];

    const maxVisiblePages = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));

    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(
        <PaginationItem key={i}>
          <PaginationLink
            href="#"
            isActive={currentPage === i}
            onClick={(e) => {
              e.preventDefault();
              handlePageChange(i);
            }}
          >
            {i}
          </PaginationLink>
        </PaginationItem>,
      );
    }

    return pageNumbers;
  };

  const renderContent = () => {
    if (isLoading) {
      return <LoadingSk />;
    }

    if (isError) {
      return (
        <div className="text-center py-10">
          <p className="text-red-500 mb-4">Ошибка загрузки данных</p>

          <Button variant="outline" onClick={() => getTasks(filters)}>
            Retry
          </Button>
        </div>
      );
    }

    return (
      <Tasks
        data={paginatedTasks}
        isLoading={isLoading}
        error={error}
        filterStack={viewMode}
      />
    );
  };

  return (
    <>
      <div className="px-[5%] pt-[20px] h-full bg-gradient-to-br from-orange-100/10 via-rose-100/10 to-pink-200/30">
        <div className="max-w-[1250px] mx-auto">
          <div className="mb-[10px] h-[7vh] md:h-[8vh]">
            <Header />
          </div>

          <div className="mb-[10px] md:h-[8vh]">
            <Filters
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              completedFilter={completedFilter}
              onCompletedChange={setCompletedFilter}
              totalResults={filteredTasks.length}
            />
          </div>

          <section className="min-h-[75vh] max-h-[79vh] p-1 overflow-hidden">
            <div className="max-h-[70vh] p-1 overflow-auto">
              {renderContent()}
            </div>

            <div className="fixed bottom-0 left-0 right-0 py-4 bg-gradient-to-t from-white/80 to-transparent flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePreviousPage();
                      }}
                      className={
                        currentPage === 1
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>

                  {renderPageNumbers()}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNextPage();
                      }}
                      className={
                        currentPage === totalPages
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </section>
        </div>
      </div>
      <ToastContainer position="bottom-left" autoClose={2000} />
    </>
  );
}

export default App;
