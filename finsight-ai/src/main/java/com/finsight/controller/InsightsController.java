package com.finsight.controller;

import com.finsight.model.Transaction;
import com.finsight.service.TransactionService;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/insights")
@CrossOrigin(origins = "http://localhost:5173")
public class InsightsController {

    private final TransactionService service;

    public InsightsController(TransactionService service) {
        this.service = service;
    }

    @GetMapping
    public List<String> getInsights() {

        double income = 0;
        double expenses = 0;

        for (Transaction t : service.getAll()) {
            if ("INCOME".equalsIgnoreCase(t.getType())) {
                income += t.getAmount();
            } else if ("EXPENSE".equalsIgnoreCase(t.getType())) {
                expenses += t.getAmount();
            }
        }

        List<String> insights = new ArrayList<>();

        if (income == 0) {
            insights.add("Add your income to track savings.");
        } else {
            double savings = ((income - expenses) / income) * 100;

            if (savings >= 20) {
                insights.add("Great! You are saving well.");
            } else if (savings >= 0) {
                insights.add("Try to reduce your expenses.");
            } else {
                insights.add("Warning: Your expenses exceed your income.");
            }
        }

        return insights;
    }
}