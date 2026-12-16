package com.skillswap;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.data.mongodb.uri=mongodb://localhost:27017/skillswap_test_db",
        "spring.data.mongodb.database=skillswap_test_db",
        "spring.data.mongodb.auto-index-creation=true",
        "app.jwt.secret=TestEnvironmentJwtSecretKeyForSkillSwapVerification2026"
})
class SkillSwapBackendTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MongoTemplate mongoTemplate;

    @BeforeEach
    void cleanTestDatabase() {
        mongoTemplate.getDb().drop();
    }

    @Test
    void fullEndToEndWorkflowAndSecurityChecks() throws Exception {
        // 0. Unauthorized access to protected endpoint -> 401
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isUnauthorized());

        // 1. Register Student A
        Map<String, String> regA = Map.of(
                "fullName", "Aarav Mehta",
                "studentId", "SS-2026-101",
                "email", "aarav.test@skillswap.edu",
                "department", "Computer Science",
                "yearOfStudy", "3rd Year",
                "password", "Secret123!"
        );
        MvcResult resRegA = mockMvc.perform(post("/api/auth/register")
                        .header("Origin", "http://localhost:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regA)))
                .andExpect(status().isCreated())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.student.password").doesNotExist())
                .andReturn();
        JsonNode nodeRegA = objectMapper.readTree(resRegA.getResponse().getContentAsString());
        String studentAId = nodeRegA.get("student").get("id").asText();

        // Duplicate email registration -> 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regA)))
                .andExpect(status().isConflict());

        // Invalid input registration -> 400 Bad Request
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", "bad-email"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors").isMap());

        // 2. Register Student B
        Map<String, String> regB = Map.of(
                "fullName", "Priya Sharma",
                "studentId", "SS-2026-102",
                "email", "priya.test@skillswap.edu",
                "department", "Visual Communication",
                "yearOfStudy", "2nd Year",
                "password", "Secret123!"
        );
        MvcResult resRegB = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regB)))
                .andExpect(status().isCreated())
                .andReturn();
        String studentBId = objectMapper.readTree(resRegB.getResponse().getContentAsString())
                .get("student").get("id").asText();

        // 3. Login using both accounts (+ invalid password -> 401)
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "aarav.test@skillswap.edu",
                                "password", "WrongPass!"
                        ))))
                .andExpect(status().isUnauthorized());

        MvcResult loginARes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "aarav.test@skillswap.edu",
                                "password", "Secret123!"
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        String tokenA = objectMapper.readTree(loginARes.getResponse().getContentAsString())
                .get("token").asText();

        MvcResult loginBRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "priya.test@skillswap.edu",
                                "password", "Secret123!"
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        String tokenB = objectMapper.readTree(loginBRes.getResponse().getContentAsString())
                .get("token").asText();

        // Verify /api/auth/me and /api/students/me
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("aarav.test@skillswap.edu"));

        mockMvc.perform(put("/api/students/me")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "bio", "Passionate Python and backend mentor."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bio").value("Passionate Python and backend mentor."));

        // 4. Add Python skill for Student A
        MvcResult skillARes = mockMvc.perform(post("/api/skills")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "skillName", "Python",
                                "skillCategory", "Programming",
                                "skillLevel", "ADVANCED",
                                "description", "Python scripting, algorithms, and data pipelines.",
                                "skillType", "TEACH"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String skillAId = objectMapper.readTree(skillARes.getResponse().getContentAsString())
                .get("id").asText();

        // Student B tries to delete Student A's skill -> 403 Forbidden
        mockMvc.perform(delete("/api/skills/" + skillAId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isForbidden());

        // 5. Add Photoshop skill for Student B
        mockMvc.perform(post("/api/skills")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "skillName", "Photoshop",
                                "skillCategory", "Graphic & Media",
                                "skillLevel", "BEGINNER",
                                "description", "Layers, retouching, and poster design fundamentals.",
                                "skillType", "TEACH"
                        ))))
                .andExpect(status().isCreated());

        // 6. Student A searches for Photoshop (excludes own Python skill)
        mockMvc.perform(get("/api/skills/search")
                        .param("keyword", "photoshop")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].skillName").value("Photoshop"))
                .andExpect(jsonPath("$[0].student.id").value(studentBId));

        // Student B searches for Python -> sees Student A; Student A searches for Python -> excluded!
        mockMvc.perform(get("/api/skills/search")
                        .param("keyword", "python")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        // 7. Send exchange request from Student A to Student B
        Map<String, String> reqPayload = Map.of(
                "receiverStudentId", studentBId,
                "skillOffered", "Python",
                "skillRequested", "Photoshop",
                "message", "Hi Priya, let's swap Python for Photoshop!"
        );
        MvcResult reqRes = mockMvc.perform(post("/api/requests")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reqPayload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.requestStatus").value("PENDING"))
                .andReturn();
        String requestId = objectMapper.readTree(reqRes.getResponse().getContentAsString())
                .get("id").asText();

        // Duplicate active request -> 409 Conflict
        mockMvc.perform(post("/api/requests")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reqPayload)))
                .andExpect(status().isConflict());

        // Student A (sender) cannot accept their own sent request -> 403 Forbidden
        mockMvc.perform(put("/api/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isForbidden());

        // 8. Student B accepts the request -> 200 OK
        mockMvc.perform(put("/api/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.requestStatus").value("ACCEPTED"));

        // 9. Schedule a learning session between Student A and Student B
        MvcResult sesRes = mockMvc.perform(post("/api/sessions")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "studentBId", studentBId,
                                "skillName", "Photoshop",
                                "sessionDate", "2026-12-20",
                                "sessionTime", "16:30:00",
                                "description", "Hands-on Photoshop layers and masking session."
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sessionStatus").value("SCHEDULED"))
                .andReturn();
        String sessionId = objectMapper.readTree(sesRes.getResponse().getContentAsString())
                .get("id").asText();

        // Feedback before completion -> 400 Bad Request
        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sessionId", sessionId,
                                "rating", 5,
                                "comments", "Too early!"
                        ))))
                .andExpect(status().isBadRequest());

        // 10. Mark session completed
        mockMvc.perform(put("/api/sessions/" + sessionId + "/complete")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sessionStatus").value("COMPLETED"));

        // 11. Submit feedback from both participants
        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sessionId", sessionId,
                                "rating", 5,
                                "comments", "Priya explained Photoshop layers clearly!"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.receiverStudentId").value(studentBId));

        // Duplicate feedback by Student A -> 409 Conflict
        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sessionId", sessionId,
                                "rating", 4,
                                "comments", "Duplicate attempt"
                        ))))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sessionId", sessionId,
                                "rating", 5,
                                "comments", "Great peer session with Aarav!"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.receiverStudentId").value(studentAId));

        // Verify feedback & Dashboard stats calculated from MongoDB
        mockMvc.perform(get("/api/feedback/student/" + studentBId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].rating").value(5));

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSkillsAdded").value(1))
                .andExpect(jsonPath("$.totalSentRequests").value(1))
                .andExpect(jsonPath("$.acceptedRequests").value(1))
                .andExpect(jsonPath("$.completedSessions").value(1))
                .andExpect(jsonPath("$.recentActivities", not(empty())));

        // Additional endpoint & ownership coverage
        mockMvc.perform(get("/api/students/" + studentBId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Priya Sharma"))
                .andExpect(jsonPath("$.teachSkills", hasSize(1)));

        mockMvc.perform(get("/api/skills/teach")
                        .param("category", "Graphic & Media")
                        .param("level", "BEGINNER")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(put("/api/skills/" + skillAId)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "skillName", "Python",
                                "skillCategory", "Programming",
                                "skillLevel", "ADVANCED",
                                "description", "Updated Python description with FastAPI and Pandas.",
                                "skillType", "TEACH"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Updated Python description with FastAPI and Pandas."));

        mockMvc.perform(get("/api/requests/sent").header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/requests/received").header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/requests/accepted").header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(get("/api/sessions/completed").header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }
}
