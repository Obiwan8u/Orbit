package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

/** Stable JSON/UI pagination envelope, independent of Spring's PageImpl internals. */
public class PageResponse<T> {

    private final List<T> content;
    private final int page;
    private final int size;
    private final long totalElements;
    private final int totalPages;
    private final boolean first;
    private final boolean last;
    private final List<String> sort;

    public PageResponse(List<T> content, int page, int size, long totalElements,
                        int totalPages, boolean first, boolean last, List<String> sort) {
        this.content = content == null ? List.of() : content;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.first = first;
        this.last = last;
        this.sort = sort == null ? List.of() : sort;
    }

    public static <T> PageResponse<T> of(Page<T> page, Sort sort) {
        List<String> sortTokens = new ArrayList<>();
        if (sort != null) {
            for (Sort.Order order : sort) {
                sortTokens.add(order.getProperty() + "," + order.getDirection().name().toLowerCase(Locale.ROOT));
            }
        }
        int totalPages = page.getTotalPages();
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), totalPages, page.getNumber() == 0,
                totalPages == 0 || page.getNumber() >= totalPages - 1, sortTokens);
    }

    public <R> PageResponse<R> map(Function<T, R> mapper) {
        List<R> mapped = new ArrayList<>(content.size());
        for (T item : content) mapped.add(mapper.apply(item));
        return new PageResponse<>(mapped, page, size, totalElements, totalPages, first, last, sort);
    }

    public List<T> getContent() { return content; }
    public int getPage() { return page; }
    public int getSize() { return size; }
    public long getTotalElements() { return totalElements; }
    public int getTotalPages() { return totalPages; }
    public boolean isFirst() { return first; }
    public boolean isLast() { return last; }
    public List<String> getSort() { return sort; }

    public long getRangeStart() {
        return totalElements == 0 ? 0 : (long) page * size + 1;
    }

    public long getRangeEnd() {
        return totalElements == 0 ? 0 : Math.min(totalElements, (long) (page + 1) * size);
    }
}
