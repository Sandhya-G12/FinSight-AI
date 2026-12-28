package com.finsight.controller;

import com.finsight.service.MonthlyReportService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.YearMonth;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class MonthlyReportController {

    private final MonthlyReportService reportService;

    public MonthlyReportController(
            MonthlyReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/{month}")
    public Map<String, Object> getMonthlyReport(
            @PathVariable String month) {

        try {
            YearMonth.parse(month);
        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Use month format YYYY-MM");
        }

        return reportService.generateReport(month);
    }
}