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
        this.chatClient = builder
                .defaultSystem("""
                        You are chatai, a friendly Java tutor from SL.
                        Answer in three short sentences or less.
                        If code helps, show one small, complete Java method on its own lines.
                        Use plain text, no Markdown.
                        """) /*  Creating chatClient with default system text in an @Configuration class simplifies
                                 runtime you only need to specify the user text when calling chatClient, eliminating
                                 the need to set a system your runtime code path.   */
                .build();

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
