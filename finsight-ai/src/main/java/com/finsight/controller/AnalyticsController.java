package com.finsight.controller;

import com.finsight.model.Transaction;
import com.finsight.service.TransactionService;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final TransactionService service;

    public AnalyticsController(TransactionService service) {
        this.service = service;
    }

    @GetMapping
    public Map<String, Double> getAnalytics() {

        double income = 0;
        double expenses = 0;

        for (Transaction t : service.getAll()) {

            if ("INCOME".equalsIgnoreCase(t.getType())) {
                income += t.getAmount();
            } else if ("EXPENSE".equalsIgnoreCase(t.getType())) {
                expenses += t.getAmount();
            }
        }

        double balance = income - expenses;

        double savings = income > 0
                ? (balance / income) * 100 : 0;

        Map<String, Double> result = new HashMap<>();

        result.put("totalIncome", income);
        result.put("totalExpenses", expenses);
        result.put("balance", balance);
        result.put("savingsPercentage", savings);

        return result;
    }
}