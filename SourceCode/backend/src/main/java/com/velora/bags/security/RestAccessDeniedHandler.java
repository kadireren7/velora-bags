package com.velora.bags.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/** 403 Forbidden: the user is logged in but does not have the required role (e.g. USER calling /api/admin). */
@Component
public class RestAccessDeniedHandler implements AccessDeniedHandler {

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response, AccessDeniedException ex)
            throws IOException {
        JsonErrorWriter.write(request, response, 403, "Forbidden", "Bu işlem için yetkiniz yok.");
    }
}
