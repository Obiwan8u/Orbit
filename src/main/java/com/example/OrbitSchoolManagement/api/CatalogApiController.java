package com.example.OrbitSchoolManagement.api;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.OrbitSchoolManagement.filter.BatchFilter;
import com.example.OrbitSchoolManagement.filter.CatalogFilterService;
import com.example.OrbitSchoolManagement.filter.CourseFilter;
import com.example.OrbitSchoolManagement.filter.FilterParams;
import com.example.OrbitSchoolManagement.filter.InvalidFilterException;
import com.example.OrbitSchoolManagement.filter.PageQuery;
import com.example.OrbitSchoolManagement.filter.PageResponse;
import com.example.OrbitSchoolManagement.filter.StudentFilter;
import com.example.OrbitSchoolManagement.filter.TeacherFilter;

/**
 * Read-only JSON catalogue API.
 *
 * <pre>
 * GET /api/students?q=hnin&status=ACTIVE,INACTIVE&courseId=2&batchId=1
 *                  &admissionFrom=2026-01-01&admissionTo=2026-12-31&page=0&size=20&sort=name,asc
 * GET /api/courses?q=tech&status=ACTIVE&room=B-203&capacityMin=20&capacityMax=40
 * GET /api/batches?activeOn=2026-06-01&academicYear=2026-2027&sort=startDate,desc
 * GET /api/teachers?activeOn=2026-06-01&department=IT%20Fundamentals&employmentType=PERMANENT
 * </pre>
 */
@RestController
@RequestMapping("/api")
public class CatalogApiController {

    private final CatalogFilterService catalog;

    public CatalogApiController(CatalogFilterService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/students")
    public PageResponse<CatalogDtos.StudentDto> students(@RequestParam MultiValueMap<String, String> params) {
        FilterParams p = FilterParams.of(params);
        StudentFilter filter = StudentFilter.from(p);
        PageQuery query = PageQuery.of(p.integer("page"), p.integer("size"));
        return catalog.studentPage(filter, query, p.rawList("sort")).map(CatalogDtos.StudentDto::from);
    }

    @GetMapping("/courses")
    public PageResponse<CatalogDtos.CourseDto> courses(@RequestParam MultiValueMap<String, String> params) {
        FilterParams p = FilterParams.of(params);
        CourseFilter filter = CourseFilter.from(p);
        PageQuery query = PageQuery.of(p.integer("page"), p.integer("size"));
        return catalog.coursePage(filter, query, p.rawList("sort")).map(CatalogDtos.CourseDto::from);
    }

    @GetMapping("/batches")
    public PageResponse<CatalogDtos.BatchDto> batches(@RequestParam MultiValueMap<String, String> params) {
        FilterParams p = FilterParams.of(params);
        BatchFilter filter = BatchFilter.from(p);
        PageQuery query = PageQuery.of(p.integer("page"), p.integer("size"));
        return catalog.batchPage(filter, query, p.rawList("sort")).map(CatalogDtos.BatchDto::from);
    }

    @GetMapping("/teachers")
    public PageResponse<CatalogDtos.TeacherDto> teachers(@RequestParam MultiValueMap<String, String> params) {
        FilterParams p = FilterParams.of(params);
        TeacherFilter filter = TeacherFilter.from(p);
        PageQuery query = PageQuery.of(p.integer("page"), p.integer("size"));
        return catalog.teacherPage(filter, query, p.rawList("sort")).map(CatalogDtos.TeacherDto::from);
    }

    @ExceptionHandler(InvalidFilterException.class)
    public ResponseEntity<Map<String, Object>> invalidFilter(InvalidFilterException ex) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", "INVALID_FILTER");
        body.put("message", ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }
}
