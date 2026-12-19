package com.velora.bags.service;

import com.velora.bags.dto.response.DashboardResponse;
import com.velora.bags.entity.OrderStatus;
import com.velora.bags.entity.QuestionStatus;
import com.velora.bags.entity.Role;
import com.velora.bags.mapper.OrderMapper;
import com.velora.bags.mapper.ProductMapper;
import com.velora.bags.mapper.QuestionMapper;
import com.velora.bags.repository.OrderRepository;
import com.velora.bags.repository.ProductQuestionRepository;
import com.velora.bags.repository.ProductRepository;
import com.velora.bags.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** All dashboard numbers are calculated from the real database tables. */
@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductQuestionRepository questionRepository;
    private final ProductMapper productMapper;
    private final OrderMapper orderMapper;
    private final QuestionMapper questionMapper;

    public DashboardService(ProductRepository productRepository, OrderRepository orderRepository,
                            UserRepository userRepository, ProductQuestionRepository questionRepository,
                            ProductMapper productMapper, OrderMapper orderMapper, QuestionMapper questionMapper) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
        this.productMapper = productMapper;
        this.orderMapper = orderMapper;
        this.questionMapper = questionMapper;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        return new DashboardResponse(
                productRepository.countByDeletedFalse(),
                orderRepository.count(),
                userRepository.countByRole(Role.USER),
                orderRepository.sumTotalExcludingStatus(OrderStatus.CANCELLED),
                questionRepository.countByStatus(QuestionStatus.PENDING),
                productRepository.findTop10ByDeletedFalseAndStockLessThanEqualOrderByStockAsc(ProductService.LOW_STOCK_THRESHOLD)
                        .stream().map(productMapper::toResponse).toList(),
                questionRepository.findByStatusOrderByCreatedAtDesc(QuestionStatus.PENDING).stream().limit(5)
                        .map(q -> questionMapper.toResponse(q, true, null)).toList(),
                orderRepository.findTop5ByOrderByCreatedAtDesc().stream().map(orderMapper::toResponse).toList());
    }
}
