
package com.finsight.service;

import com.finsight.model.Transaction;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class FinancialAdvisorService {

    private final TransactionService transactionService;

    public FinancialAdvisorService(
            TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    public Map<String, Object> getAdvice() {

        List<Transaction> transactions =
                transactionService.getAll();

        double income = 0;
        double expenses = 0;

        Map<String, Double> categories = new HashMap<>();
        List<String> suggestions = new ArrayList<>();

        for (Transaction t : transactions) {

            double amount = t.getAmount();

            if ("INCOME".equalsIgnoreCase(t.getType())) {
                income += amount;
            }

            if ("EXPENSE".equalsIgnoreCase(t.getType())) {

                expenses += amount;

                String category = t.getCategory();

                if (category == null || category.isBlank()) {
                    category = "Other";
                }

                categories.merge(category, amount, Double::sum);
            }
        }

        double balance = income - expenses;

        double savingsRate = income > 0
                ? (balance / income) * 100
                : 0;

        String highestCategory = "None";
        double highestAmount = 0;

        for (Map.Entry<String, Double> entry :
                categories.entrySet()) {

            if (entry.getValue() > highestAmount) {
                highestCategory = entry.getKey();
                highestAmount = entry.getValue();
            }
        }

        int healthScore = 0;

        if (income <= 0) {

            suggestions.add(
                    "Add your income to calculate your savings rate."
            );

        } else {

            healthScore = (int) Math.round(
                    Math.max(0, Math.min(100, savingsRate))
            );

            if (savingsRate >= 50) {

                suggestions.add(
                        "Excellent! You are saving a large portion of your income."
                );

            } else if (savingsRate >= 20) {

                suggestions.add(
                        "Good job! Try to maintain your savings habit."
                );

            } else if (savingsRate >= 0) {

                suggestions.add(
                        "Consider reducing unnecessary expenses to improve your savings."
                );

            } else {

                suggestions.add(
                        "Your expenses exceed your income. Review your spending."
                );
            }
        }

        if (highestAmount > 0) {

            suggestions.add(
                    highestCategory +
                    " is your highest spending category. " +
                    "Consider setting a separate spending limit."
            );
        }

        if (balance > 0) {

            suggestions.add(
                    "You have INR " +
                    String.format("%.2f", balance) +
                    " remaining. Consider setting aside some for savings."
            );
        }

        if (transactions.isEmpty()) {

            suggestions.add(
                    "Add transactions to receive financial suggestions."
            );
        }

        Map<String, Object> result = new HashMap<>();

        result.put("totalIncome", income);
        result.put("totalExpenses", expenses);
        result.put("balance", balance);
        result.put("savingsRate", savingsRate);
        result.put("healthScore", healthScore);
        result.put("highestCategory", highestCategory);
        result.put("suggestions", suggestions);

        return result;
    }
}
