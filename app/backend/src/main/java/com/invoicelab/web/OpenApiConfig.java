package com.invoicelab.web;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

@Configuration
public class OpenApiConfig {
    /** Response fields that may be null. Every other response field is always present. */
    private static final Set<String> NULLABLE = Set.of("paidDate", "notes", "phone", "city", "country",
            "vatNumber", "productId");

    /**
     * Makes the contract strict: in every response schema all fields are required,
     * and the few that can be null say so. Contract tests rely on this.
     */
    @Bean
    @SuppressWarnings({"rawtypes", "unchecked"})
    OpenApiCustomizer strictResponses() {
        return openApi -> openApi.getComponents().getSchemas().forEach((name, schema) -> {
            if (name.endsWith("Request") || schema.getProperties() == null) {
                return;
            }
            Map<String, Schema> properties = schema.getProperties();
            properties.forEach((field, property) -> {
                if (NULLABLE.contains(field) && property.getTypes() != null) {
                    Set<String> types = new LinkedHashSet<>(property.getTypes());
                    types.add("null");
                    property.setTypes(types);
                }
            });
            schema.setRequired(new ArrayList<>(properties.keySet()));
        });
    }

    @Bean
    OpenAPI invoiceLabApi() {
        return new OpenAPI()
                .info(new Info().title("InvoiceLab API").version("1.0.0")
                        .description("Training API for the AI Test Automation course. "
                                + "Sign in with POST /api/auth/login, then send the token as a bearer token."))
                .components(new Components().addSecuritySchemes("bearer",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList("bearer"));
    }
}
