package com.example.OrbitSchoolManagement.filter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Filters for TEACHER listing. TEACHER has no foreign keys to COURSE/BATCH, so
 * this filter intentionally has no courseId/batchId parameters.
 */
public class TeacherFilter {

    private String q;
    private List<String> status = new ArrayList<>();
    private List<String> department = new ArrayList<>();
    private List<String> position = new ArrayList<>();
    private List<String> specialisation = new ArrayList<>();
    private List<String> employmentType = new ArrayList<>();
    private LocalDate startFrom;
    private LocalDate startTo;
    private LocalDate endFrom;
    private LocalDate endTo;
    private LocalDate activeOn;

    public static TeacherFilter from(FilterParams params) {
        return from(params, null);
    }

    public static TeacherFilter from(FilterParams params, String prefix) {
        TeacherFilter filter = new TeacherFilter();
        filter.setQ(params.text(prefix, "q"));
        filter.setStatus(params.list(prefix, "status"));
        filter.setDepartment(params.list(prefix, "department"));
        filter.setPosition(params.list(prefix, "position"));
        filter.setSpecialisation(params.list(prefix, "specialisation"));
        filter.setEmploymentType(params.list(prefix, "employmentType"));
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
        employmentType = FilterNormalizer.upperStrings(employmentType);
        department = FilterNormalizer.strings(department);
        position = FilterNormalizer.strings(position);
        specialisation = FilterNormalizer.strings(specialisation);
    }

    public String getQ() { return q; }
    public void setQ(String q) { this.q = q; }

    public List<String> getStatus() { return status; }
    public void setStatus(List<String> status) { this.status = status == null ? new ArrayList<>() : status; }

    public List<String> getDepartment() { return department; }
    public void setDepartment(List<String> department) { this.department = department == null ? new ArrayList<>() : department; }

    public List<String> getPosition() { return position; }
    public void setPosition(List<String> position) { this.position = position == null ? new ArrayList<>() : position; }

    public List<String> getSpecialisation() { return specialisation; }
    public void setSpecialisation(List<String> specialisation) { this.specialisation = specialisation == null ? new ArrayList<>() : specialisation; }

    public List<String> getEmploymentType() { return employmentType; }
    public void setEmploymentType(List<String> employmentType) { this.employmentType = employmentType == null ? new ArrayList<>() : employmentType; }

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
