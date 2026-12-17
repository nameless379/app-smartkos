package com.smartkos.controller;

import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/database")
public class DatabaseTestController {
    private final JdbcTemplate jdbcTemplate;

    public DatabaseTestController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/test")
    public Map<String, Object> testConnection() {
        String database = jdbcTemplate.queryForObject("SELECT DATABASE()", String.class);
        Integer testQuery = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        return Map.of(
                "status", "Connected",
                "database", database == null ? "" : database,
                "testQuery", testQuery == null ? 0 : testQuery);
    }
}
