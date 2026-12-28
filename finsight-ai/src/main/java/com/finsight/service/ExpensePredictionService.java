package com.finsight.service;

import com.finsight.model.Transaction;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.Map;

@Service
public class ExpensePredictionService {

    private final TransactionService transactionService;

    public ExpensePredictionService(
            TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    public Map<String, Object> predictExpenses() {

        double totalIncome = 0;
        double totalExpenses = 0;

        YearMonth currentMonth = YearMonth.now();

        Map<YearMonth, Double> monthlyExpenses =
                new HashMap<>();

        for (Transaction t : transactionService.getAll()) {

            if ("INCOME".equalsIgnoreCase(
                    String.valueOf(t.getType()))) {
                totalIncome += t.getAmount();
            }

            if ("EXPENSE".equalsIgnoreCase(
                    String.valueOf(t.getType()))) {

                totalExpenses += t.getAmount();

                try {
                    LocalDate date = LocalDate.parse(
                            String.valueOf(t.getDate()));

                    YearMonth month = YearMonth.from(date);

                    if (month.isBefore(currentMonth)) {
                        monthlyExpenses.merge(
                                month, t.getAmount(), Double::sum);
                    }

                } catch (Exception e) {
                    // Skip invalid dates for monthly prediction
                }
            }
        }

        double predictedExpenses;
        String method;

        if (monthlyExpenses.isEmpty()) {

            predictedExpenses = totalExpenses * 1.10;
            method = "Baseline: 10% increase";

        } else {

            double sum = monthlyExpenses.values()
                    .stream()
                    .mapToDouble(Double::doubleValue)
                    .sum();

            predictedExpenses = sum / monthlyExpenses.size();

            method = "Average of recorded completed months";
        }

        predictedExpenses =
                Math.round(predictedExpenses * 100.0) / 100.0;

        double predictedBalance =
                totalIncome - predictedExpenses;

        String warning;

        if (totalIncome == 0) {
            warning = "No income recorded yet.";
        } else if (predictedExpenses > totalIncome) {
            warning = "Warning! Predicted expenses exceed income.";
        } else {
            warning = "Your predicted spending is within your income.";
        }

        Map<String, Object> result = new HashMap<>();

        result.put("totalIncome", totalIncome);
        result.put("totalExpenses", totalExpenses);
        result.put("predictedExpenses", predictedExpenses);
        result.put("predictedBalance", predictedBalance);
        result.put("warning", warning);
        result.put("method", method);
        result.put("monthsAnalyzed", monthlyExpenses.size());

        return result;
    }
}