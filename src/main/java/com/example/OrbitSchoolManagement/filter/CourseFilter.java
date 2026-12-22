package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;

/** Filters for COURSE listing. */
public class CourseFilter {

    private String q;
    private List<String> status = new ArrayList<>();
    private List<String> room = new ArrayList<>();
    private Integer capacityMin;
    private Integer capacityMax;

    public static CourseFilter from(FilterParams params) {
        return from(params, null);
    }

    public static CourseFilter from(FilterParams params, String prefix) {
        CourseFilter filter = new CourseFilter();
        filter.setQ(params.text(prefix, "q"));
        filter.setStatus(params.list(prefix, "status"));
        filter.setRoom(params.list(prefix, "room"));
        filter.setCapacityMin(params.integer(prefix, "capacityMin"));
        filter.setCapacityMax(params.integer(prefix, "capacityMax"));
        filter.normalize();
        return filter;
    }

    public void normalize() {
        q = FilterNormalizer.text(q);
        status = FilterNormalizer.upperStrings(status);
        room = FilterNormalizer.strings(room);
    }

    public String getQ() { return q; }
    public void setQ(String q) { this.q = q; }

    public List<String> getStatus() { return status; }
    public void setStatus(List<String> status) { this.status = status == null ? new ArrayList<>() : status; }

    public List<String> getRoom() { return room; }
    public void setRoom(List<String> room) { this.room = room == null ? new ArrayList<>() : room; }

    public Integer getCapacityMin() { return capacityMin; }
    public void setCapacityMin(Integer capacityMin) { this.capacityMin = capacityMin; }

    public Integer getCapacityMax() { return capacityMax; }
    public void setCapacityMax(Integer capacityMax) { this.capacityMax = capacityMax; }
}
