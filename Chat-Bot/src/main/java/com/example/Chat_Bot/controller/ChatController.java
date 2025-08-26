package com.example.Chat_Bot.controller;

import com.example.Chat_Bot.Dto.ChatRequest;
import com.example.Chat_Bot.Dto.ChatResponse;
import com.example.Chat_Bot.service.GeminiService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final GeminiService geminiService;

    public ChatController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest req) {
        String reply = geminiService.generateText(req.getMessage());
        return ResponseEntity.ok(new ChatResponse(reply));
    }

    // Simple health check endpoint
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ok");
    }
}
