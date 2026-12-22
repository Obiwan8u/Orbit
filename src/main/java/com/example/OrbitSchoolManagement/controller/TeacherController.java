package com.example.OrbitSchoolManagement.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.OrbitSchoolManagement.filter.CatalogFilterService;
import com.example.OrbitSchoolManagement.filter.FilterParams;
import com.example.OrbitSchoolManagement.filter.FilterUrls;
import com.example.OrbitSchoolManagement.filter.PageQuery;
import com.example.OrbitSchoolManagement.filter.PageResponse;
import com.example.OrbitSchoolManagement.filter.StudentFilter;
import com.example.OrbitSchoolManagement.model.Student;

import jakarta.servlet.http.HttpSession;

@Controller
public class TeacherController extends OrbitControllerSupport {

    private final CatalogFilterService catalog;

    public TeacherController(CatalogFilterService catalog) {
        this.catalog = catalog;
    }

    private String teacherPage(HttpSession session, String view) {
        String denied = guard(session, "TEACHER");
        return denied != null ? denied : view;
    }

    @GetMapping({"/teacher", "/teacher/"})
    public String dashboard(HttpSession session) {
        return teacherPage(session, "teacher/index");
    }

    @GetMapping("/teacher/students")
    public String students(@RequestParam(name = "edit", required = false) Integer edit,
                           @RequestParam(name = "add", required = false) Boolean add,
                           @RequestParam MultiValueMap<String, String> params,
                           HttpSession session, Model model) {
        String denied = guard(session, "TEACHER");
        if (denied != null) return denied;
        FilterParams fp = FilterParams.of(params);
        StudentFilter filter = StudentFilter.from(fp);
        PageQuery pageQuery = PageQuery.of(fp.integer("page"), fp.integer("size"));
        PageResponse<Student> page = catalog.studentPage(filter, pageQuery, fp.rawList("sort"));
        String sortParam = page.getSort().isEmpty() ? "id,asc" : page.getSort().get(0);

        Student form = edit == null ? null : store.findStudent(edit);
        if (form == null) form = newStudentForm();
        model.addAttribute("students", page.getContent());
        model.addAttribute("studentPage", page);
        model.addAttribute("studentFilter", filter);
        model.addAttribute("sortParam", sortParam);
        model.addAttribute("studentForm", form);
        model.addAttribute("courses", store.getCourses());
        model.addAttribute("batches", store.getBatches());
        model.addAttribute("openStudentModal", Boolean.TRUE.equals(add));

        Map<String, Object> base = new LinkedHashMap<>();
        base.put("q", filter.getQ());
        base.put("status", filter.getStatus());
        base.put("courseId", filter.getCourseId());
        base.put("batchId", filter.getBatchId());
        base.put("admissionFrom", filter.getAdmissionFrom());
        base.put("admissionTo", filter.getAdmissionTo());
        base.put("sort", sortParam);
        base.put("size", page.getSize());
        model.addAttribute("prevPageUrl", page.isFirst() ? null
                : FilterUrls.withParams("/teacher/students", withPage(base, page.getPage() - 1)));
        model.addAttribute("nextPageUrl", page.isLast() ? null
                : FilterUrls.withParams("/teacher/students", withPage(base, page.getPage() + 1)));
        return "teacher/students";
    }

    private static Map<String, Object> withPage(Map<String, Object> base, int page) {
        Map<String, Object> copy = new LinkedHashMap<>(base);
        copy.put("page", page);
        return copy;
    }

    @PostMapping("/teacher/students")
    public String addStudent(@ModelAttribute("studentForm") Student form, HttpSession session) {
        String denied = guard(session, "TEACHER");
        if (denied != null) return denied;
        form.setId(0);
        store.addStudent(form);
        return "redirect:/teacher/students";
    }

    @PostMapping("/teacher/students/{id}")
    public String updateStudent(@PathVariable int id, @ModelAttribute("studentForm") Student form, HttpSession session) {
        String denied = guard(session, "TEACHER");
        if (denied != null) return denied;
        store.updateStudent(id, form);
        return "redirect:/teacher/students";
    }

    @GetMapping("/teacher/today")
    public String today(HttpSession session) {
        return teacherPage(session, "teacher/today");
    }

    @GetMapping("/teacher/upcoming")
    public String upcoming(HttpSession session) {
        return teacherPage(session, "teacher/upcoming");
    }

    @GetMapping("/teacher/manage-attendance")
    public String manageAttendance(HttpSession session) {
        return teacherPage(session, "teacher/manage-attendance");
    }

    @GetMapping("/teacher/attendance")
    public String attendance(HttpSession session) {
        return teacherPage(session, "teacher/attendance");
    }

    @GetMapping("/teacher/courses")
    public String courses(HttpSession session) {
        return teacherPage(session, "teacher/courses");
    }

    @GetMapping("/teacher/timetable")
    public String timetable(HttpSession session) {
        return teacherPage(session, "teacher/timetable");
    }

    @GetMapping("/teacher/leave")
    public String leave(HttpSession session) {
        return teacherPage(session, "teacher/leave");
    }

    @GetMapping("/teacher/requests")
    public String requests(HttpSession session) {
        return teacherPage(session, "teacher/requests");
    }

    @GetMapping("/teacher/leave-types")
    public String leaveTypes(HttpSession session) {
        return teacherPage(session, "teacher/leave-types");
    }

    @GetMapping("/teacher/position")
    public String position(HttpSession session) {
        return teacherPage(session, "teacher/position");
    }

    @GetMapping("/teacher/notifications")
    public String notifications(HttpSession session) {
        return teacherPage(session, "teacher/notifications");
    }
}
