package com.velora.bags;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/** Checks that the whole Spring context (security, JPA, controllers) starts against PostgreSQL. */
@SpringBootTest
@ActiveProfiles({"dev", "test"})
class VeloraBagsApplicationTests {

	@Test
	void contextLoads() {
	}

}
