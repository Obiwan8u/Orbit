package com.example.OrbitSchoolManagement.filter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Filters for STUDENT listing. Null/empty values mean "do not filter". */
public class StudentFilter {

    private String q;
    private List<String> status = new ArrayList<>();
    private List<Integer> courseId = new ArrayList<>();
    private List<Integer> batchId = new ArrayList<>();
    private LocalDate admissionFrom;
    private LocalDate admissionTo;

    public static StudentFilter from(FilterParams params) {
        StudentFilter filter = new StudentFilter();
        filter.setQ(params.text("q"));
        filter.setStatus(params.list("status"));
        filter.setCourseId(params.integers("courseId"));
        filter.setBatchId(params.integers("batchId"));
        filter.setAdmissionFrom(params.date("admissionFrom"));
        filter.setAdmissionTo(params.date("admissionTo"));
        filter.normalize();
        return filter;
    }

    public void normalize() {
        q = FilterNormalizer.text(q);
        status = FilterNormalizer.upperStrings(status);
        courseId = FilterNormalizer.integers(courseId);
        batchId = FilterNormalizer.integers(batchId);
    }

    public String getQ() { return q; }
    public void setQ(String q) { this.q = q; }

    public List<String> getStatus() { return status; }
    public void setStatus(List<String> status) { this.status = status == null ? new ArrayList<>() : status; }

    public List<Integer> getCourseId() { return courseId; }
    public void setCourseId(List<Integer> courseId) { this.courseId = courseId == null ? new ArrayList<>() : courseId; }

    public List<Integer> getBatchId() { return batchId; }
    public void setBatchId(List<Integer> batchId) { this.batchId = batchId == null ? new ArrayList<>() : batchId; }

    public LocalDate getAdmissionFrom() { return admissionFrom; }
    public void setAdmissionFrom(LocalDate admissionFrom) { this.admissionFrom = admissionFrom; }

    public LocalDate getAdmissionTo() { return admissionTo; }
    public void setAdmissionTo(LocalDate admissionTo) { this.admissionTo = admissionTo; }
}
