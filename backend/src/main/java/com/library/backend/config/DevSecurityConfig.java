//TEMPORARY: for local testing only. Delete when login is ready!!!!!!!!!



package com.library.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;


@Configuration
@Profile("dev")   // works only when the "dev" profile is on
public class DevSecurityConfig {

    @Bean
    @Order(1)     // checked before the team's SecurityConfig
    SecurityFilterChain devChain(HttpSecurity http) throws Exception {
        // Allow the React app (port 5173) to call the backend
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(List.of("http://localhost:5173"));
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);

        // Open only the category and book copy addresses
            http.securityMatcher("/api/categories/**", "/api/book-copies/**", "/error")
                .cors(c -> c.configurationSource(source))
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }
}