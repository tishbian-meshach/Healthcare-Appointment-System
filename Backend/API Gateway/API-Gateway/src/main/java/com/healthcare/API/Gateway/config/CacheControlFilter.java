package com.healthcare.API.Gateway.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

@Configuration
public class CacheControlFilter implements WebFilter {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        // Add no-cache headers for critical API endpoints
        exchange.getResponse().getHeaders().add(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate");
        exchange.getResponse().getHeaders().add(HttpHeaders.PRAGMA, "no-cache");
        exchange.getResponse().getHeaders().add(HttpHeaders.EXPIRES, "0");

        return chain.filter(exchange);
    }
}