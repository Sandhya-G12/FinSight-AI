package com.finsight.service;

import com.finsight.model.Transaction;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.HashMap;
import java.util.Map;

@Service
public class MonthlyReportService {

    private final TransactionService transactionService;

    public MonthlyReportService(
            TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    public Map<String, Object> generateReport(String month) {

        double income = 0;
        double expenses = 0;

        Map<String, Double> categories = new HashMap<>();

        for (Transaction t : transactionService.getAll()) {

            if (t.getDate() == null ||
                    !t.getDate().toString().startsWith(month)) {
                continue;
            }

            String type = String.valueOf(t.getType());

            if ("INCOME".equalsIgnoreCase(type)) {
                income += t.getAmount();
            }

            if ("EXPENSE".equalsIgnoreCase(type)) {

                expenses += t.getAmount();

                String category = t.getCategory();

                if (category == null || category.isBlank()) {
                    category = "Other";
                }

                categories.merge(
                        category, t.getAmount(), Double::sum);
            }
        }

        double balance = income - expenses;

        double savingsRate = income > 0
                ? (balance / income) * 100
                : 0;

        Map<String, Object> report = new HashMap<>();

        report.put("month", month);
        report.put("totalIncome", income);
        report.put("totalExpenses", expenses);
        report.put("balance", balance);
        report.put("savingsRate",
                Math.round(savingsRate * 100.0) / 100.0);
        report.put("categoryBreakdown", categories);

        return report;
    }
}