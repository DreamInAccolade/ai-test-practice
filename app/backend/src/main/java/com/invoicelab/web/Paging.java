package com.invoicelab.web;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Set;

final class Paging {
    private Paging() {}

    /** Builds a safe page request: size 1 to 100, sort only on allowed fields, id as tie breaker. */
    static PageRequest of(int page, int size, String sort, Set<String> allowed, String defaultField) {
        String[] parts = (sort == null ? "" : sort).split(",");
        String field = allowed.contains(parts[0]) ? parts[0] : defaultField;
        Sort.Direction direction = parts.length > 1 && parts[1].equalsIgnoreCase("desc")
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        return PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(direction, field).and(Sort.by("id")));
    }

    /** PAGINATION_OVERLAP defect: pages after the first start one row too early. */
    static Pageable overlapping(PageRequest request) {
        return new PageRequest(request.getPageNumber(), request.getPageSize(), request.getSort()) {
            @Override
            public long getOffset() {
                long offset = super.getOffset();
                return offset > 0 ? offset - 1 : 0;
            }
        };
    }
}
