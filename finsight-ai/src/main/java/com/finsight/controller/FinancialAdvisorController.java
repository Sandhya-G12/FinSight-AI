
package com.finsight.controller;

import com.finsight.service.FinancialAdvisorService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/advisor")
@CrossOrigin(origins = "http://localhost:5173")
public class FinancialAdvisorController {

    private final FinancialAdvisorService advisorService;

    public FinancialAdvisorController(
            FinancialAdvisorService advisorService) {
        this.advisorService = advisorService;
    }

    @GetMapping
    public Map<String, Object> getAdvice() {
        return advisorService.getAdvice();
    }
}
