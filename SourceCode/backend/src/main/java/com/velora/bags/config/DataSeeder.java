package com.velora.bags.config;

import com.velora.bags.entity.Category;
import com.velora.bags.entity.Order;
import com.velora.bags.entity.OrderItem;
import com.velora.bags.entity.OrderStatus;
import com.velora.bags.entity.Product;
import com.velora.bags.entity.ProductQuestion;
import com.velora.bags.entity.QuestionStatus;
import com.velora.bags.entity.Role;
import com.velora.bags.entity.User;
import com.velora.bags.repository.CategoryRepository;
import com.velora.bags.repository.OrderRepository;
import com.velora.bags.repository.ProductQuestionRepository;
import com.velora.bags.repository.ProductRepository;
import com.velora.bags.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Fills an EMPTY database with demo data. Runs only with the "dev" profile,
 * so the demo accounts never exist in a production profile.
 * All people and orders here are fictional demo data.
 */
@Component
@Profile("dev")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProductQuestionRepository questionRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, CategoryRepository categoryRepository,
                      ProductRepository productRepository, OrderRepository orderRepository,
                      ProductQuestionRepository questionRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.questionRepository = questionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0 || productRepository.count() > 0) {
            log.info("Database already contains data - seeding skipped.");
            return;
        }
        User admin = user("VELORA Yönetici", "admin@velora.com", "Admin123!", Role.ADMIN, null);
        User demo = user("Deniz Demir", "user@velora.com", "User1234!", Role.USER, "Bağdat Caddesi No: 120 Daire 4");
        User demo2 = user("Ayşe Yıldız", "ayse@velora.com", "User1234!", Role.USER, "Atatürk Bulvarı No: 45 Daire 2");

        Map<String, Category> c = seedCategories();
        Map<String, Product> p = seedProducts(c);

        // past demo orders (prices are snapshots: some differ from today's price on purpose)
        order(demo, "VB-20261102-K7M2QA", OrderStatus.DELIVERED, 47,
                List.of(line(p.get("siena-shoulder-bag"), "2490.00", 1), line(p.get("luna-mini-bag"), "1190.00", 1)));
        order(demo, "VB-20261128-R4T8WX", OrderStatus.SHIPPED, 21,
                List.of(line(p.get("milano-tote"), "2790.00", 1)));
        order(demo2, "VB-20261210-H3N6PZ", OrderStatus.PREPARING, 9,
                List.of(line(p.get("aurora-evening-bag"), "1890.00", 2)));

        question(demo, p.get("milano-tote"), "İç cebi fermuarlı mı? Günlük laptop taşımaya uygun mu?",
                "Evet, iç bölmede fermuarlı bir cep bulunuyor. 13 inç dizüstü bilgisayarlar rahatça sığar.", admin, 12);
        question(demo2, p.get("vera-classic"), "Askısı çıkarılabilir mi?",
                "Evet, ayarlanabilir omuz askısı çıkarılabilir; çanta el çantası olarak da kullanılabilir.", admin, 6);
        question(demo2, p.get("luna-mini-bag"), "Telefonum (6,7 inç) bu çantaya sığar mı?", null, null, 2);

        log.info("Demo data created: {} categories, {} products, 3 users, 3 orders.", c.size(), p.size());
    }

    // ------------------------------------------------------------------ categories

    private Map<String, Category> seedCategories() {
        Object[][] rows = {
                {"Omuz Çantaları", "omuz-cantalari", "Gün boyu konfor sunan zarif omuz modelleri", "/images/products/siena-shoulder-bag-1.jpg"},
                {"El Çantaları", "el-cantalari", "Klasik çizgilere sahip yapılandırılmış el çantaları", "/images/products/vera-classic-1.jpg"},
                {"Tote Çantalar", "tote-cantalar", "Şehir temposuna uygun geniş hacimli modeller", "/images/products/milano-tote-1.jpg"},
                {"Mini Çantalar", "mini-cantalar", "Küçük boyutta büyük etki yaratan modeller", "/images/products/stella-mini-1.jpg"},
                {"Abiye Çantalar", "abiye-cantalar", "Özel davetler için ışıltılı ve zarif seçimler", "/images/products/mira-pleated-evening-1.jpg"},
                {"Çapraz Askılı Çantalar", "capraz-askili-cantalar", "Elleri serbest bırakan pratik tasarımlar", "/images/products/nova-crossbody-1.jpg"},
        };
        Map<String, Category> map = new HashMap<>();
        for (int i = 0; i < rows.length; i++) {
            Category cat = new Category();
            cat.setName((String) rows[i][0]);
            cat.setSlug((String) rows[i][1]);
            cat.setDescription((String) rows[i][2]);
            cat.setImageUrl((String) rows[i][3]);
            cat.setDisplayOrder(i);
            map.put(cat.getSlug(), categoryRepository.save(cat));
        }
        return map;
    }

    // ------------------------------------------------------------------ products

    private Map<String, Product> seedProducts(Map<String, Category> c) {
        // slug, name, category, price, oldPrice, stock, color, material, dimensions, newSeason, bestSeller, imageCount, description
        Object[][] rows = {
                {"luna-mini-bag", "Luna Mini Bag", "mini-cantalar", "1290.00", "1590.00", 14, "Pudra Pembe", "Saffiano Deri", "20 x 13 x 7 cm", true, true, 1,
                        "Geometrik kapak detayı ve ince zincir askısıyla Luna, akşam davetlerinden hafta sonu buluşmalarına kadar her kombine zarif bir dokunuş katar."},
                {"siena-shoulder-bag", "Siena Shoulder Bag", "omuz-cantalari", "2690.00", null, 18, "Taba", "Dana Derisi", "28 x 19 x 10 cm", false, true, 1,
                        "Yumuşak hatlı kapak tasarımı ve ayarlanabilir askısıyla Siena, gün boyu rahat taşınan zamansız bir omuz çantasıdır."},
                {"milano-tote", "Milano Tote", "tote-cantalar", "2990.00", "3490.00", 9, "Konyak", "Yağlı Deri", "38 x 32 x 12 cm", false, true, 1,
                        "Geniş iç hacmi ve fermuarlı iç cebiyle Milano Tote; laptop, ajanda ve günlük tüm ihtiyaçlarınız için şık bir yol arkadaşı."},
                {"aurora-evening-bag", "Aurora Evening Bag", "abiye-cantalar", "1890.00", null, 6, "Gümüş", "Metalik Kapitone", "22 x 12 x 6 cm", true, false, 1,
                        "Kapitone dokusu ve parlak gümüş tonuyla Aurora, özel geceler için ışıltılı bir abiye çanta."},
                {"vera-classic", "Vera Classic", "el-cantalari", "3290.00", null, 11, "Kiraz Kırmızısı", "Parlak Dana Derisi", "26 x 21 x 12 cm", false, true, 1,
                        "Metal kilit detayı ve yapılandırılmış formuyla Vera Classic, klasik el çantası çizgisini modern bir renkle yorumlar."},
                {"nova-crossbody", "Nova Crossbody", "capraz-askili-cantalar", "1590.00", "1890.00", 22, "Siyah", "Nubuk Deri", "23 x 15 x 8 cm", true, false, 2,
                        "Ön fermuarlı cebi ve geniş askısıyla Nova, şehirde elleri serbest bırakan pratik bir çapraz çanta."},
                {"sofia-leather-bag", "Sofia Leather Bag", "el-cantalari", "3790.00", "4290.00", 7, "Kahverengi", "Hakiki Deri", "34 x 25 x 14 cm", false, true, 1,
                        "Toka detaylı cepleri ve sağlam sapıyla Sofia, iş ve seyahat için tasarlanmış karakterli bir deri çanta."},
                {"paris-handle-bag", "Paris Handle Bag", "el-cantalari", "2490.00", null, 12, "Somon", "Hasır ve Deri", "25 x 22 x 13 cm", true, false, 1,
                        "Hasır gövde ve deri kapağın buluştuğu Paris, yaz akşamlarının vazgeçilmez el çantası."},
                {"bella-urban-tote", "Bella Urban Tote", "tote-cantalar", "2390.00", null, 16, "Siyah", "Vegan Deri", "35 x 28 x 13 cm", false, false, 1,
                        "Minimal çizgileri ve gümüş aksesuarlarıyla Bella, ofisten akşam yemeğine sorunsuz geçiş sağlar."},
                {"elena-soft-shoulder", "Elena Soft Shoulder", "omuz-cantalari", "2190.00", "2590.00", 10, "Karamel", "Süet", "30 x 26 x 12 cm", true, false, 1,
                        "Süet dokusu ve yumuşak formuyla Elena, sonbahar kombinlerine sıcak bir doku katar."},
                {"stella-mini", "Stella Mini", "mini-cantalar", "1490.00", null, 4, "Turkuaz", "Saffiano Deri", "19 x 15 x 8 cm", true, false, 1,
                        "Canlı turkuaz rengi ve kilitli kapağıyla Stella Mini, sade kombinlerin yıldızı olmaya aday."},
                {"florence-classic", "Florence Classic", "el-cantalari", "3590.00", null, 8, "Taba", "Yağlı Deri", "33 x 24 x 15 cm", false, false, 1,
                        "Perçin detayları ve çift sapıyla Florence, vintage ruhu modern kullanımla buluşturur."},
                {"mira-pleated-evening", "Mira Pleated Evening", "abiye-cantalar", "1790.00", null, 9, "Krem", "Pliseli Saten", "21 x 18 x 9 cm", true, false, 1,
                        "Pliseli gövdesi ve kavisli sapıyla Mira, heykelsi formu sevenler için tasarlandı."},
                {"clara-quilted-clutch", "Clara Quilted Clutch", "abiye-cantalar", "1690.00", "1990.00", 13, "Beyaz", "Kapitone Deri", "24 x 14 x 5 cm", false, true, 2,
                        "Kapitone dokusu ve zincir askısıyla Clara, ister elde ister omuzda taşınabilen bir portföy."},
                {"iris-beaded-clutch", "Iris Beaded Clutch", "abiye-cantalar", "1390.00", null, 5, "İnci Beyazı", "Boncuk İşleme", "20 x 12 x 5 cm", false, false, 1,
                        "El işi boncuk detaylarıyla Iris, düğün ve davetlerde zarif bir tamamlayıcı."},
                {"rosa-croco-mini", "Rosa Croco Mini", "mini-cantalar", "1190.00", null, 0, "Fuşya", "Kroko Desenli Deri", "19 x 11 x 4 cm", false, false, 1,
                        "Kroko desenli yüzeyi ve canlı rengiyle Rosa, küçük ama dikkat çekici bir mini çanta."},
                {"bianca-studded-mini", "Bianca Studded Mini", "mini-cantalar", "1090.00", "1290.00", 3, "Pembe", "Zımbalı Deri", "19 x 11 x 4 cm", true, false, 1,
                        "Zımba detaylı yüzeyiyle Bianca, gece kombinlerine eğlenceli bir enerji katar."},
                {"ada-satchel", "Ada Satchel", "capraz-askili-cantalar", "2290.00", null, 15, "Gri", "Dana Derisi", "27 x 20 x 10 cm", false, true, 1,
                        "Altın tokaları ve okul çantası formuyla Ada, klasik bir satchel modelini çapraz askıyla sunar."},
                {"cleo-bowling-bag", "Cleo Bowling Bag", "el-cantalari", "2590.00", null, 6, "Siyah", "Kroko Kabartmalı Deri", "30 x 18 x 15 cm", false, false, 1,
                        "Bowling formu ve kabartmalı dokusuyla Cleo, retro bir silueti modern detaylarla yorumlar."},
                {"mila-camera-bag", "Mila Camera Bag", "capraz-askili-cantalar", "1990.00", null, 12, "Taba", "Yağlı Deri", "26 x 17 x 9 cm", false, false, 2,
                        "Çift ön cebi ve geniş askısıyla Mila, kamera çantası esintili kullanışlı bir model."},
                {"defne-barrel-crossbody", "Defne Barrel Crossbody", "capraz-askili-cantalar", "1490.00", null, 2, "Konyak", "Dana Derisi", "22 x 12 x 12 cm", true, false, 1,
                        "Silindir formu ve ince askısıyla Defne, minimal stile modern bir yorum getirir."},
                {"lara-floral-bag", "Lara Floral Bag", "el-cantalari", "2890.00", "3290.00", 5, "Çok Renkli", "Baskılı Deri", "28 x 21 x 11 cm", false, false, 1,
                        "Tropikal çiçek baskısıyla Lara, sanatsal bir el çantası arayanlar için."},
                {"selin-garden-handle", "Selin Garden Handle", "el-cantalari", "2690.00", null, 7, "Pembe Çiçekli", "Baskılı Deri", "27 x 22 x 12 cm", true, false, 1,
                        "Bahar çiçekleri baskısı ve metal kilidiyle Selin, romantik bir el çantası."},
                {"petra-teal-satchel", "Petra Teal Satchel", "omuz-cantalari", "2390.00", null, 10, "Petrol Mavisi", "Dana Derisi", "29 x 21 x 11 cm", false, false, 1,
                        "Altın kilitli kapağı ve derin petrol mavisi tonuyla Petra, hem elde hem omuzda şık durur."},
                {"ece-woven-shopper", "Ece Woven Shopper", "tote-cantalar", "3190.00", "3690.00", 8, "Konyak", "Örgü Deri", "40 x 30 x 14 cm", true, true, 1,
                        "El örgüsü deri gövdesi ve zincir detayıyla Ece, geniş hacimli lüks bir shopper."},
                {"nil-pastel-shoulder", "Nil Pastel Shoulder", "omuz-cantalari", "1790.00", null, 14, "Buz Mavisi", "Saffiano Deri", "24 x 16 x 7 cm", true, false, 1,
                        "Pastel buz mavisi rengi ve kompakt formuyla Nil, ilkbahar gardırobunun ferah dokunuşu."},
                {"ayla-blush-top-handle", "Ayla Blush Top Handle", "mini-cantalar", "1590.00", null, 9, "Gül Kurusu", "Kapitone Deri", "21 x 17 x 9 cm", false, false, 1,
                        "Kapitone kapağı ve damla kilidiyle Ayla, romantik bir mini el çantası."},
                {"lina-sculpt-tote", "Lina Sculpt Tote", "tote-cantalar", "2790.00", null, 0, "Koyu Yeşil", "Kroko Desenli Deri", "32 x 26 x 13 cm", false, false, 1,
                        "Mimari formu ve koyu yeşil kroko dokusuyla Lina, güçlü bir duruş sergiler."},
                {"dora-evening-clutch", "Dora Evening Clutch", "abiye-cantalar", "1290.00", null, 17, "Bordo", "Pürüzsüz Deri", "26 x 16 x 3 cm", false, false, 3,
                        "Sade zarf formu ve mıknatıslı kapağıyla Dora, akşam davetleri için minimal bir portföy."},
                {"leyla-cognac-hobo", "Leyla Cognac Hobo", "omuz-cantalari", "2890.00", null, 11, "Konyak", "Hakiki Deri", "36 x 28 x 12 cm", false, true, 2,
                        "Altın aksesuarları ve fermuarlı ana bölmesiyle Leyla, gün boyu konforlu bir hobo çanta."},
                {"sera-sand-shoulder", "Sera Sand Shoulder", "omuz-cantalari", "1990.00", "2290.00", 13, "Kum Beji", "Nubuk Deri", "27 x 18 x 9 cm", true, false, 1,
                        "Kum beji tonu ve yumuşak dokusuyla Sera, nötr kombinlerin tamamlayıcısı."},
                {"gaia-sky-bag", "Gaia Sky Bag", "omuz-cantalari", "2190.00", null, 6, "Gök Mavisi", "Dana Derisi", "26 x 19 x 10 cm", false, false, 1,
                        "Yumuşak gök mavisi rengi ve metal kilidiyle Gaia, ofis kombinlerine ferahlık katar."},
                {"nora-metallic-evening", "Nora Metallic Evening", "abiye-cantalar", "1590.00", null, 8, "Füme Metalik", "Metalik Deri", "22 x 14 x 6 cm", false, false, 1,
                        "Metalik yüzeyi ve zincir askısıyla Nora, gece davetlerinde ışığı yakalar."},
        };
        Map<String, Product> map = new HashMap<>();
        Instant base = Instant.now().minus(60, ChronoUnit.DAYS);
        for (int i = 0; i < rows.length; i++) {
            Object[] r = rows[i];
            Product p = new Product();
            p.setSlug((String) r[0]);
            p.setName((String) r[1]);
            p.setCategory(c.get((String) r[2]));
            p.setPrice(new BigDecimal((String) r[3]));
            p.setCompareAtPrice(r[4] == null ? null : new BigDecimal((String) r[4]));
            p.setStock((Integer) r[5]);
            p.setColor((String) r[6]);
            p.setMaterial((String) r[7]);
            p.setDimensions((String) r[8]);
            p.setNewSeason((Boolean) r[9]);
            p.setBestSeller((Boolean) r[10]);
            p.setDescription((String) r[12]);
            List<String> urls = new ArrayList<>();
            for (int n = 1; n <= (Integer) r[11]; n++) {
                urls.add("/images/products/" + r[0] + "-" + n + ".jpg");
            }
            p.replaceImages(urls);
            // new-season products get newer creation dates, so "newest" sorting looks natural
            p.setCreatedAt(base.plus(p.isNewSeason() ? 30 + i : i, ChronoUnit.DAYS));
            map.put(p.getSlug(), productRepository.save(p));
        }
        return map;
    }

    // ------------------------------------------------------------------ helpers

    private User user(String name, String email, String rawPassword, Role role, String address) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setRole(role);
        u.setPhone("0555 000 00 00");
        u.setAddress(address);
        u.setCity(address == null ? null : "İstanbul");
        u.setDistrict(address == null ? null : "Kadıköy");
        return userRepository.save(u);
    }

    private record Line(Product product, BigDecimal price, int quantity) {
    }

    private Line line(Product product, String priceAtPurchase, int quantity) {
        return new Line(product, new BigDecimal(priceAtPurchase), quantity);
    }

    private void order(User user, String number, OrderStatus status, int daysAgo, List<Line> lines) {
        Order o = new Order();
        o.setUser(user);
        o.setOrderNumber(number);
        o.setStatus(status);
        o.setFullName(user.getFullName());
        o.setEmail(user.getEmail());
        o.setPhone(user.getPhone());
        o.setAddress(user.getAddress());
        o.setCity(user.getCity());
        o.setDistrict(user.getDistrict());
        o.setPaymentMethod("DEMO_CARD");
        BigDecimal subtotal = BigDecimal.ZERO;
        for (Line l : lines) {
            OrderItem item = new OrderItem();
            item.setProduct(l.product());
            item.setProductName(l.product().getName());
            item.setProductImageUrl(l.product().getMainImageUrl());
            item.setUnitPrice(l.price());
            item.setQuantity(l.quantity());
            item.setLineTotal(l.price().multiply(BigDecimal.valueOf(l.quantity())));
            o.addItem(item);
            subtotal = subtotal.add(item.getLineTotal());
        }
        BigDecimal shipping = subtotal.compareTo(new BigDecimal("1500.00")) >= 0 ? new BigDecimal("0.00") : new BigDecimal("79.90");
        o.setSubtotal(subtotal);
        o.setShippingFee(shipping);
        o.setTotal(subtotal.add(shipping));
        o.setCreatedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        orderRepository.save(o);
    }

    private void question(User user, Product product, String text, String answer, User admin, int daysAgo) {
        ProductQuestion q = new ProductQuestion();
        q.setUser(user);
        q.setProduct(product);
        q.setQuestion(text);
        q.setCreatedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        if (answer != null) {
            q.setAnswer(answer);
            q.setStatus(QuestionStatus.ANSWERED);
            q.setAnsweredBy(admin);
            q.setAnsweredAt(Instant.now().minus(daysAgo - 1L, ChronoUnit.DAYS));
        } else {
            q.setStatus(QuestionStatus.PENDING);
        }
        questionRepository.save(q);
    }
}
