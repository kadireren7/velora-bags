package com.velora.bags.service;

import com.velora.bags.dto.request.AnswerRequest;
import com.velora.bags.dto.request.QuestionRequest;
import com.velora.bags.dto.response.QuestionResponse;
import com.velora.bags.entity.Product;
import com.velora.bags.entity.ProductQuestion;
import com.velora.bags.entity.QuestionStatus;
import com.velora.bags.exception.ResourceNotFoundException;
import com.velora.bags.mapper.QuestionMapper;
import com.velora.bags.repository.ProductQuestionRepository;
import com.velora.bags.repository.UserRepository;
import com.velora.bags.security.CurrentUser;
import com.velora.bags.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class QuestionService {

    private final ProductQuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final ProductService productService;
    private final QuestionMapper questionMapper;
    private final CurrentUser currentUser;

    public QuestionService(ProductQuestionRepository questionRepository, UserRepository userRepository,
                           ProductService productService, QuestionMapper questionMapper, CurrentUser currentUser) {
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.productService = productService;
        this.questionMapper = questionMapper;
        this.currentUser = currentUser;
    }

    /** Product page: answered questions for everyone, plus the caller's own pending questions. */
    @Transactional(readOnly = true)
    public List<QuestionResponse> listForProduct(Long productId) {
        productService.findVisible(productId);
        UserPrincipal user = currentUser.getOrNull();
        Long userId = user == null ? null : user.id();
        return questionRepository.findVisibleForProduct(productId, userId == null ? -1L : userId).stream()
                .map(q -> questionMapper.toResponse(q, false, userId))
                .toList();
    }

    /** Saves a new question with status PENDING. The author is the logged-in user. */
    @Transactional
    public QuestionResponse ask(Long productId, QuestionRequest request) {
        Long userId = currentUser.id();
        Product product = productService.findVisible(productId);
        ProductQuestion question = new ProductQuestion();
        question.setProduct(product);
        question.setUser(userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı.")));
        question.setQuestion(request.question().trim());
        question.setStatus(QuestionStatus.PENDING);
        return questionMapper.toResponse(questionRepository.save(question), false, userId);
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> myQuestions() {
        Long userId = currentUser.id();
        return questionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(q -> questionMapper.toResponse(q, false, userId)).toList();
    }

    // ------------------------------------------------------------------ admin

    @Transactional(readOnly = true)
    public List<QuestionResponse> listForAdmin(QuestionStatus status) {
        List<ProductQuestion> questions = status == null
                ? questionRepository.findAllByOrderByCreatedAtDesc()
                : questionRepository.findByStatusOrderByCreatedAtDesc(status);
        return questions.stream().map(q -> questionMapper.toResponse(q, true, null)).toList();
    }

    /** Answers a question or edits an existing answer. Only ADMIN can reach this (see SecurityConfig). */
    @Transactional
    public QuestionResponse answer(Long questionId, AnswerRequest request) {
        ProductQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Soru bulunamadı."));
        question.setAnswer(request.answer().trim());
        question.setStatus(QuestionStatus.ANSWERED);
        question.setAnsweredBy(userRepository.getReferenceById(currentUser.id()));
        question.setAnsweredAt(Instant.now());
        return questionMapper.toResponse(question, true, null);
    }
}
