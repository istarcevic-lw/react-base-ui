import { useState, useCallback, useMemo } from 'react';
import type { PaginationParams, Sort, Filter } from '@/types';

export interface PageStateConfig {
  initialPage?: number;
  initialPageSize?: number;
  initialSort?: Sort | null;
  initialFilters?: Filter[];
  initialSearch?: string;
}

export interface PageState {
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  resetPagination: () => void;
  sort: Sort | null;
  setSort: (sort: Sort | null) => void;
  toggleSort: (field: string) => void;
  filters: Filter[];
  setFilters: (filters: Filter[]) => void;
  addFilter: (filter: Filter) => void;
  removeFilter: (field: string) => void;
  clearFilters: () => void;
  search: string;
  setSearch: (search: string) => void;
  clearSearch: () => void;
  selectedIds: Set<string>;
  setSelectedIds: (ids: Set<string>) => void;
  toggleSelection: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;
  isSelected: (id: string) => boolean;
  queryParams: PaginationParams & {
    search?: string;
    filters?: Record<string, unknown>;
  };
  resetAll: () => void;
}

export function usePageState(config: PageStateConfig = {}): PageState {
  const {
    initialPage = 1,
    initialPageSize = 10,
    initialSort = null,
    initialFilters = [],
    initialSearch = '',
  } = config;

  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [sort, setSort] = useState<Sort | null>(initialSort);
  const [filters, setFilters] = useState<Filter[]>(initialFilters);
  const [search, setSearchState] = useState(initialSearch);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPage(1);
  }, []);

  const resetPagination = useCallback(() => {
    setPage(initialPage);
    setPageSizeState(initialPageSize);
  }, [initialPage, initialPageSize]);

  const toggleSort = useCallback((field: string) => {
    setSort((prev) => {
      if (!prev || prev.field !== field) {
        return { field, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { field, direction: 'desc' };
      }
      return null;
    });
  }, []);

  const addFilter = useCallback((filter: Filter) => {
    setFilters((prev) => {
      const existing = prev.findIndex((f) => f.field === filter.field);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = filter;
        return updated;
      }
      return [...prev, filter];
    });
    setPage(1);
  }, []);

  const removeFilter = useCallback((field: string) => {
    setFilters((prev) => prev.filter((f) => f.field !== field));
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters([]);
    setPage(1);
  }, []);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchState('');
    setPage(1);
  }, []);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback((ids: string[]) => {
    setSelectedIds(new Set(ids));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isSelected = useCallback(
    (id: string) => selectedIds.has(id),
    [selectedIds]
  );

  const queryParams = useMemo(() => {
    const params: PaginationParams & {
      search?: string;
      filters?: Record<string, unknown>;
    } = {
      page,
      pageSize,
    };

    if (sort) {
      params.sortBy = sort.field;
      params.sortOrder = sort.direction;
    }

    if (search) {
      params.search = search;
    }

    if (filters.length > 0) {
      params.filters = filters.reduce(
        (acc, f) => {
          acc[f.field] = { operator: f.operator, value: f.value };
          return acc;
        },
        {} as Record<string, unknown>
      );
    }

    return params;
  }, [page, pageSize, sort, search, filters]);

  const resetAll = useCallback(() => {
    setPage(initialPage);
    setPageSizeState(initialPageSize);
    setSort(initialSort);
    setFilters(initialFilters);
    setSearchState(initialSearch);
    setSelectedIds(new Set());
  }, [
    initialPage,
    initialPageSize,
    initialSort,
    initialFilters,
    initialSearch,
  ]);

  return {
    page,
    pageSize,
    setPage,
    setPageSize,
    resetPagination,
    sort,
    setSort,
    toggleSort,
    filters,
    setFilters,
    addFilter,
    removeFilter,
    clearFilters,
    search,
    setSearch,
    clearSearch,
    selectedIds,
    setSelectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
    isSelected,
    queryParams,
    resetAll,
  };
}

export default usePageState;
