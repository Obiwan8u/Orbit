package com.example.OrbitSchoolManagement.controller;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.OrbitSchoolManagement.model.UserAccount;

import jakarta.servlet.http.HttpSession;

@Controller
public class AuthController extends OrbitControllerSupport {

    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final Pattern USERNAME = Pattern.compile("^[A-Za-z0-9._-]{3,30}$");
    private static final Set<String> ROLES = Set.of("ADMIN", "TEACHER", "STUDENT");

    @GetMapping({"/", "/login"})
    public String signInPage(HttpSession session, Model model) {
        UserAccount user = sessionUser(session);
        if (user != null) return homeFor(user.getRole());
        model.addAttribute("username", "");
        return "index";
    }

    @GetMapping("/register")
    public String signUpPage(HttpSession session, Model model) {
        UserAccount user = sessionUser(session);
        if (user != null) return homeFor(user.getRole());
        model.addAttribute("username", "");
        return "index";
    }

    @PostMapping("/login")
    public String login(@RequestParam(required = false) String username,
                        @RequestParam(required = false) String password,
                        HttpSession session, Model model) {
        String name = username == null ? "" : username.trim();
        String pass = password == null ? "" : password;
        if (name.isEmpty() || pass.isEmpty()) {
            return loginError(model, name, "Enter your username and password.");
        }
        UserAccount user = store.findUserByUsername(name);
        if (user == null || !pass.equals(user.getPassword())) {
            return loginError(model, name, "Incorrect username or password.");
        }
        session.setAttribute(SESSION_USER, user.getId());
        return homeFor(user.getRole());
    }

    private String loginError(Model model, String username, String message) {
        model.addAttribute("username", username);
        model.addAttribute("loginError", message);
        return "index";
    }

    @PostMapping("/register")
    public String register(@RequestParam(required = false) String name,
                           @RequestParam(required = false) String email,
                           @RequestParam(required = false) String username,
                           @RequestParam(required = false) String password,
                           @RequestParam(required = false) String role,
                           HttpSession session, Model model) {
        String fullName = name == null ? "" : name.trim();
        String mail = email == null ? "" : email.trim();
        String uname = username == null ? "" : username.trim();
        String pass = password == null ? "" : password;
        String accountType = role == null ? "STUDENT" : role.trim().toUpperCase(Locale.ROOT);
        if (!ROLES.contains(accountType)) accountType = "STUDENT";

        String error = null;
        if (fullName.isEmpty()) error = "Enter your full name.";
        else if (mail.isEmpty() || !EMAIL.matcher(mail).matches()) error = "Enter a valid email address.";
        else if (!USERNAME.matcher(uname).matches()) error = "Username must be 3-30 characters using letters, numbers, dots, dashes or underscores.";
        else if (pass.length() < 6) error = "Password must be at least 6 characters.";
        else if (store.findUserByUsername(uname) != null) error = "That username is already taken.";
        else if (store.emailExists(mail)) error = "That email address is already registered.";

        if (error != null) {
            model.addAttribute("signupError", error);
            model.addAttribute("signupName", fullName);
            model.addAttribute("signupEmail", mail);
            model.addAttribute("signupUsername", uname);
            model.addAttribute("username", "");
            return "index";
        }

        UserAccount created = store.registerUser(fullName, mail, uname, pass, accountType);
        session.setAttribute(SESSION_USER, created.getId());
        return homeFor(created.getRole());
    }

    @PostMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/";
    }

    @GetMapping("/search")
    public String search(@RequestParam(name = "q", required = false) String q, HttpSession session) {
        UserAccount user = sessionUser(session);
        if (user == null) return "redirect:/";
        String query = q == null ? "" : q.trim();
        String encoded = URLEncoder.encode(query, StandardCharsets.UTF_8);
        if ("ADMIN".equals(user.getRole())) {
            return query.isEmpty() ? "redirect:/admin/students" : "redirect:/admin/students?q=" + encoded;
        }
        if ("TEACHER".equals(user.getRole())) {
            return query.isEmpty() ? "redirect:/teacher/students" : "redirect:/teacher/students?q=" + encoded;
        }
        return "redirect:/student/today";
    }

    @GetMapping("/notifications")
    public String notifications(HttpSession session) {
        UserAccount user = sessionUser(session);
        if (user == null) return "redirect:/";
        if ("ADMIN".equals(user.getRole())) return "redirect:/admin/notifications";
        if ("TEACHER".equals(user.getRole())) return "redirect:/teacher/notifications";
        return "redirect:/student/notifications";
    }
}
