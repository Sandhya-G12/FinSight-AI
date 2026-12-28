package com.finsight.controller;

import com.finsight.model.Budget;
import com.finsight.repository.BudgetRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "http://localhost:5173")
public class BudgetController {

    private final BudgetRepository budgetRepository;

    public BudgetController(BudgetRepository budgetRepository) {
        this.budgetRepository = budgetRepository;
    }

    @GetMapping("/{month}")
    public ResponseEntity<Budget> getBudget(
            @PathVariable String month) {

        try {
            YearMonth.parse(month);
        } catch (DateTimeParseException e) {
            return ResponseEntity.badRequest().build();
        }

        return budgetRepository.findByMonth(month)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Budget> saveBudget(
            @RequestBody Budget request) {

        String month = request.getMonth();

        if (month == null || request.getAmount() == null
                || !Double.isFinite(request.getAmount())
                || request.getAmount() <= 0) {
            return ResponseEntity.badRequest().build();
        }

        try {
            YearMonth.parse(month);
        } catch (DateTimeParseException e) {
            return ResponseEntity.badRequest().build();
        }

        Budget budget = budgetRepository.findByMonth(month)
                .orElseGet(Budget::new);

        budget.setMonth(month);
        budget.setAmount(request.getAmount());

        return ResponseEntity.ok(budgetRepository.save(budget));
    }
}