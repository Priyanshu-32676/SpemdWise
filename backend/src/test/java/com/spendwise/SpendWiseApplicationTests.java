package com.spendwise;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;

class SpendWiseApplicationTests {

    @Test
    @DisplayName("SpendWise Application class loads and instantiates cleanly")
    void applicationClassLoads() {
        SpendWiseApplication app = new SpendWiseApplication();
        assertNotNull(app);
    }
}
