package com.velora.bags;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end API tests through the real Spring Security filter chain and PostgreSQL (ecommdb_test).
 * Each test runs in a transaction that is rolled back, so the test database stays clean.
 * The "dev" profile seeds the demo users and products on the first run.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles({"dev", "test"})
@Transactional
class ApiIntegrationTest {

    private static final String CHECKOUT = """
            {"fullName":"Test Kullanici","email":"test@velora.com","phone":"05550000000",
             "address":"Test Mahallesi Ornek Sokak No 1","city":"Istanbul","district":"Kadikoy",
             "paymentMethod":"DEMO_CARD"}""";

    @Autowired
    private MockMvc mvc;

    /** Used to clear JPA's first-level cache, because the stock is changed with a bulk UPDATE query. */
    @Autowired
    private EntityManager entityManager;

    // ---------- helpers ----------

    private String login(String email, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private String registerNewUser() throws Exception {
        String email = "t-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
        String body = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Test Kullanici\",\"email\":\"%s\",\"password\":\"Test1234!\"}".formatted(email)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private int firstInStockProductId() throws Exception {
        String body = mvc.perform(get("/api/products?inStock=true&size=1"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.content[0].id");
    }

    private int stockOf(int productId) throws Exception {
        entityManager.flush();
        entityManager.clear();
        String body = mvc.perform(get("/api/products/" + productId)).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.stock");
    }

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    // ---------- authentication & authorization ----------

    @Test
    void productsArePublic() throws Exception {
        mvc.perform(get("/api/products")).andExpect(status().isOk()).andExpect(jsonPath("$.content").isArray());
        mvc.perform(get("/api/categories")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(6));
    }

    @Test
    void wrongPasswordIsRejectedWith401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"user@velora.com\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpointsRequireAdminRole() throws Exception {
        mvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());
        String user = login("user@velora.com", "User1234!");
        mvc.perform(get("/api/admin/dashboard").header("Authorization", bearer(user))).andExpect(status().isForbidden());
        String admin = login("admin@velora.com", "Admin123!");
        mvc.perform(get("/api/admin/dashboard").header("Authorization", bearer(admin)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalProducts").isNumber());
    }

    @Test
    void registrationCannotAssignAdminRole() throws Exception {
        String email = "role-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Hacker Deneme\",\"email\":\"%s\",\"password\":\"Test1234!\",\"role\":\"ADMIN\"}".formatted(email)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("USER"));
    }

    @Test
    void duplicateEmailIsRejected() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Deniz Demir\",\"email\":\"user@velora.com\",\"password\":\"Test1234!\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void invalidTokenIsRejected() throws Exception {
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer not-a-real-token"))
                .andExpect(status().isUnauthorized());
    }

    // ---------- cart, order, stock, transaction history ----------

    @Test
    void placingAnOrderDecreasesStockAndIsPrivate() throws Exception {
        String buyer = registerNewUser();
        int productId = firstInStockProductId();
        int stockBefore = stockOf(productId);

        mvc.perform(post("/api/cart/items").header("Authorization", bearer(buyer)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":%d,\"quantity\":1}".formatted(productId)))
                .andExpect(status().isOk());

        String order = mvc.perform(post("/api/orders").header("Authorization", bearer(buyer))
                        .contentType(MediaType.APPLICATION_JSON).content(CHECKOUT))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderNumber").exists())
                .andReturn().getResponse().getContentAsString();
        int orderId = JsonPath.read(order, "$.id");

        // stock decreased by exactly the purchased quantity
        org.junit.jupiter.api.Assertions.assertEquals(stockBefore - 1, stockOf(productId));
        // cart is emptied
        mvc.perform(get("/api/cart").header("Authorization", bearer(buyer))).andExpect(jsonPath("$.items.length()").value(0));
        // order appears in the buyer's history
        mvc.perform(get("/api/orders/me").header("Authorization", bearer(buyer)))
                .andExpect(jsonPath("$[0].id").value(orderId));
        // another user cannot read it
        String other = registerNewUser();
        mvc.perform(get("/api/orders/" + orderId).header("Authorization", bearer(other))).andExpect(status().isNotFound());
    }

    @Test
    void orderIsBlockedWhenStockIsInsufficient() throws Exception {
        String admin = login("admin@velora.com", "Admin123!");
        String buyer = registerNewUser();
        int productId = firstInStockProductId();

        mvc.perform(post("/api/cart/items").header("Authorization", bearer(buyer)).contentType(MediaType.APPLICATION_JSON)
                .content("{\"productId\":%d,\"quantity\":2}".formatted(productId))).andExpect(status().isOk());
        // admin lowers the stock below the cart quantity
        mvc.perform(patch("/api/admin/products/" + productId + "/stock").header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON).content("{\"operation\":\"SET\",\"amount\":1}")).andExpect(status().isOk());

        mvc.perform(post("/api/orders").header("Authorization", bearer(buyer))
                        .contentType(MediaType.APPLICATION_JSON).content(CHECKOUT))
                .andExpect(status().isConflict());
        org.junit.jupiter.api.Assertions.assertEquals(1, stockOf(productId));
    }

    @Test
    void stockCannotBecomeNegative() throws Exception {
        String admin = login("admin@velora.com", "Admin123!");
        int productId = firstInStockProductId();
        mvc.perform(patch("/api/admin/products/" + productId + "/stock").header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"operation\":\"DECREASE\",\"amount\":100000}"))
                .andExpect(status().isBadRequest());
    }

    // ---------- admin product management ----------

    @Test
    void productAddedByAdminAppearsInStoreAndCanBeHidden() throws Exception {
        String admin = login("admin@velora.com", "Admin123!");
        String name = "Test Bag " + UUID.randomUUID().toString().substring(0, 6);
        String body = """
                {"name":"%s","description":"Admin panelinden eklenen test ürünü.","categoryId":1,
                 "price":1500.00,"compareAtPrice":1800.00,"stock":7,"color":"Siyah","material":"Deri",
                 "dimensions":"20 x 15 x 8 cm","imageUrls":["/images/products/luna-mini-bag-1.jpg"],
                 "newSeason":true,"active":true}""".formatted(name);

        // a normal user cannot create products
        String user = login("user@velora.com", "User1234!");
        mvc.perform(post("/api/admin/products").header("Authorization", bearer(user))
                .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());

        String created = mvc.perform(post("/api/admin/products").header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.discountPercent").value(17))
                .andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(created, "$.id");

        mvc.perform(get("/api/products").param("search", name)).andExpect(jsonPath("$.totalElements").value(1));

        // deactivated products disappear from the store
        mvc.perform(patch("/api/admin/products/" + id + "/status").header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON).content("{\"active\":false}")).andExpect(status().isOk());
        mvc.perform(get("/api/products").param("search", name)).andExpect(jsonPath("$.totalElements").value(0));
    }

    // ---------- product questions ----------

    @Test
    void questionIsAnsweredByAdminAndShownOnProductPage() throws Exception {
        String user = registerNewUser();
        int productId = firstInStockProductId();

        String q = mvc.perform(post("/api/products/" + productId + "/questions").header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"question\":\"Bu çantanın içine tablet sığar mı?\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        int questionId = JsonPath.read(q, "$.id");

        // a normal user cannot answer
        mvc.perform(patch("/api/admin/questions/" + questionId + "/answer").header("Authorization", bearer(user))
                .contentType(MediaType.APPLICATION_JSON).content("{\"answer\":\"Evet\"}")).andExpect(status().isForbidden());

        String admin = login("admin@velora.com", "Admin123!");
        mvc.perform(patch("/api/admin/questions/" + questionId + "/answer").header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"answer\":\"Evet, 11 inç tablete kadar sığar.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ANSWERED"));

        // visible to anonymous visitors on the product page
        mvc.perform(get("/api/products/" + productId + "/questions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == %d)].answer".formatted(questionId)).value("Evet, 11 inç tablete kadar sığar."));
    }
}
