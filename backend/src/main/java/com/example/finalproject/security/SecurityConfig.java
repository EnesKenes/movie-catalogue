package com.example.finalproject.security;

import com.example.finalproject.service.impl.CustomUserDetailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtRequestFilter jwtRequestFilter;
    private final CustomUserDetailService customUserDetailService;

    @Autowired
    public SecurityConfig(
            JwtRequestFilter jwtRequestFilter, CustomUserDetailService customUserDetailService) {
        this.jwtRequestFilter = jwtRequestFilter;
        this.customUserDetailService = customUserDetailService;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http.csrf(AbstractHttpConfigurer::disable)
                .cors(AbstractHttpConfigurer::disable)
                .userDetailsService(customUserDetailService)
                .authorizeHttpRequests(
                        auth ->
                                auth
                                        // swagger & public paths
                                        .requestMatchers(
                                                "/swagger-ui/**",
                                                "/v3/api-docs/**",
                                                "/swagger-ui.html",
                                                "/swagger-resources/**",
                                                "/webjars/**",
                                                "/v2/api-docs",
                                                "/images/**",
                                                "/api/health").permitAll()

                                        // authentication
                                        .requestMatchers("/auth/login").permitAll()

                                        // registration (open only if you allow self-signup)
                                        .requestMatchers(HttpMethod.POST, "/api/users").permitAll()

                                        // forgot password
                                        .requestMatchers(HttpMethod.POST, "/auth/forgot-password").permitAll()
                                        .requestMatchers(HttpMethod.POST, "/auth/reset-password").permitAll()

                                        // rating endpoints
                                        .requestMatchers(HttpMethod.POST, "/api/ratings").hasRole("USER") // add/update rating
                                        .requestMatchers(HttpMethod.GET, "/api/ratings/movie/*/user/*").hasAnyRole("USER", "ADMIN") // user's rating
                                        .requestMatchers(HttpMethod.GET, "/api/ratings/movie/*/average").hasAnyRole("USER", "ADMIN") // global rating

                                        // USER & ADMIN access (viewing movies, lists)
                                        .requestMatchers(HttpMethod.GET, "/api/movies/**").hasAnyRole("USER", "ADMIN")
                                        .requestMatchers("/api/lists/**").hasAnyRole("USER", "ADMIN")

                                        // ADMIN-only access (managing users, movies, directors)
                                        .requestMatchers("/api/users/**").hasRole("ADMIN")
                                        .requestMatchers("/api/movies/**").hasRole("ADMIN")
                                        .requestMatchers("/api/directors/**").hasRole("ADMIN")

                                        // everything else requires authentication
                                        .anyRequest().authenticated())
                .sessionManagement(
                        session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}
