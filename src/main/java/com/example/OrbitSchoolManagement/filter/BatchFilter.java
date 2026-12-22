package com.example.OrbitSchoolManagement.filter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Filters for BATCH listing, including the "active on date" predicate. */
public class BatchFilter {

    private String q;
    private List<String> status = new ArrayList<>();
    private List<String> academicYear = new ArrayList<>();
    private LocalDate startFrom;
    private LocalDate startTo;
    private LocalDate endFrom;
    private LocalDate endTo;
    private LocalDate activeOn;

    public static BatchFilter from(FilterParams params) {
        return from(params, null);
    }

    public static BatchFilter from(FilterParams params, String prefix) {
        BatchFilter filter = new BatchFilter();
        filter.setQ(params.text(prefix, "q"));
        filter.setStatus(params.list(prefix, "status"));
        filter.setAcademicYear(params.list(prefix, "academicYear"));
        filter.setStartFrom(params.date(prefix, "startFrom"));
        filter.setStartTo(params.date(prefix, "startTo"));
        filter.setEndFrom(params.date(prefix, "endFrom"));
        filter.setEndTo(params.date(prefix, "endTo"));
        filter.setActiveOn(params.date(prefix, "activeOn"));
        filter.normalize();
        return filter;
    }

    public void normalize() {
        q = FilterNormalizer.text(q);
        status = FilterNormalizer.upperStrings(status);
        academicYear = FilterNormalizer.strings(academicYear);
    }

    public String getQ() { return q; }
    public void setQ(String q) { this.q = q; }

    public List<String> getStatus() { return status; }
    public void setStatus(List<String> status) { this.status = status == null ? new ArrayList<>() : status; }

    public List<String> getAcademicYear() { return academicYear; }
    public void setAcademicYear(List<String> academicYear) { this.academicYear = academicYear == null ? new ArrayList<>() : academicYear; }

    public LocalDate getStartFrom() { return startFrom; }
    public void setStartFrom(LocalDate startFrom) { this.startFrom = startFrom; }

    public LocalDate getStartTo() { return startTo; }
    public void setStartTo(LocalDate startTo) { this.startTo = startTo; }

    public LocalDate getEndFrom() { return endFrom; }
    public void setEndFrom(LocalDate endFrom) { this.endFrom = endFrom; }

    public LocalDate getEndTo() { return endTo; }
    public void setEndTo(LocalDate endTo) { this.endTo = endTo; }

    public LocalDate getActiveOn() { return activeOn; }
    public void setActiveOn(LocalDate activeOn) { this.activeOn = activeOn; }
}
