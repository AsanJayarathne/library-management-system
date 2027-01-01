package com.library.backend.controller;

import com.library.backend.dto.dashboard.LibrarianDashboardResponse;
import com.library.backend.dto.dashboard.StudentDashboardResponse;
import com.library.backend.service.DashboardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/librarian")
    public LibrarianDashboardResponse librarianDashboard() {
        return dashboardService.getLibrarianDashboard();
    }

    @GetMapping("/student")
    public StudentDashboardResponse studentDashboard(Authentication authentication) {
        return dashboardService.getStudentDashboard(authentication.getName());
    }
}
