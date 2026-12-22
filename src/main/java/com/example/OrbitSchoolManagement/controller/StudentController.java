package com.example.OrbitSchoolManagement.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import jakarta.servlet.http.HttpSession;

@Controller
public class StudentController extends OrbitControllerSupport {

    private String studentPage(HttpSession session, String view) {
        String denied = guard(session, "STUDENT");
        return denied != null ? denied : view;
    }

    @GetMapping({"/student", "/student/"})
    public String dashboard(HttpSession session) {
        return studentPage(session, "student/index");
    }

    @GetMapping("/student/profile")
    public String profile(HttpSession session) {
        return studentPage(session, "student/profile");
    }

    @GetMapping("/student/today")
    public String today(HttpSession session) {
        return studentPage(session, "student/today");
    }

    @GetMapping("/student/attendance")
    public String attendance(HttpSession session) {
        return studentPage(session, "student/attendance");
    }

    @GetMapping("/student/timetable")
    public String timetable(HttpSession session) {
        return studentPage(session, "student/timetable");
    }

    @GetMapping("/student/leave")
    public String leave(HttpSession session) {
        return studentPage(session, "student/leave");
    }

    @GetMapping("/student/notifications")
    public String notifications(HttpSession session) {
        return studentPage(session, "student/notifications");
    }
}
