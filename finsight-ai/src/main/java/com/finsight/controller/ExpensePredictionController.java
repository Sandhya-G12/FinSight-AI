package com.finsight.controller;

import com.finsight.service.ExpensePredictionService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ExpensePredictionController {

    private final ExpensePredictionService predictionService;

    public ExpensePredictionController(
            ExpensePredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @GetMapping("/prediction")
    public Map<String, Object> getPrediction() {
        return predictionService.predictExpenses();
    }
}