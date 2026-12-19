package com.velora.bags.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        long totalProducts,
        long totalOrders,
        long totalUsers,
        BigDecimal demoSalesTotal,
        long pendingQuestionCount,
        List<ProductResponse> lowStockProducts,
        List<QuestionResponse> pendingQuestions,
        List<OrderResponse> recentOrders
) {
}
