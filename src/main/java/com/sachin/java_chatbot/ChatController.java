package com.sachin.java_chatbot;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    private final ChatClient chatClient;

    // Build chat client builder, Creating a prototype ChatClient.Builder bean for inject into our class
    public ChatController(ChatClient.Builder builder){
        this.chatClient = builder.build();

    }

    @GetMapping("/chat")
    public String chat(@RequestParam String q){
        return chatClient.prompt() //starts a new request
                .user(q) //adds our question
                .call() // send it,waits
                .content(); // The answer as text
    }

    @GetMapping("/recipe")
        public Recipe recipe(@RequestParam String dish){
        return chatClient.prompt()
                .user("Give me a simple recipe for" + dish)
                .call()
                .entity(Recipe.class);
        }

    //Stream the answer endpoint
    // The stream() method let get an asynchronous response
    @GetMapping("/stream")
    public Flux<String> stream(@RequestParam String q){
        return chatClient.prompt()
                .user(q)
                .stream()
                .content();
    }


}
