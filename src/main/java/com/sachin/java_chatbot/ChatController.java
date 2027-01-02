package com.sachin.java_chatbot;

import org.springframework.ai.chat.client.AdvisorParams;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    private final ChatClient chatClient;

    @Value("classpath:/prompts/tutor.st")
    private Resource tutorPrompt;

    @Value("classpath:/prompts/quiz.st")
    private Resource quizPrompt;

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
    public Flux<String> stream(@RequestParam String q,
        @RequestParam(defaultValue = "complete beginner") String level) {
        return chatClient.prompt()
                .system(s -> s.text(tutorPrompt).param("level", level)) //return the text from tutor and fill in the blank called level.
                .user(q)
                .stream()
                .content();
    }

    @GetMapping("/quiz")
    public Quiz quiz(@RequestParam String topic,
                     @RequestParam(defaultValue = "3") int count) {
        Quiz quiz = chatClient.prompt()  // a new request
                .user(u -> u.text(quizPrompt)  // template + blank
                        .param("topic", topic)
                        .param("count", count))
                .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)  // native structured output
                .call()   // Send it and wait
                .entity(Quiz.class);  // a Quiz object
        for (QuizQuestion q : quiz.questions()){  // answerIndex outside the options? throw an error, ask again
            if (q.answerIndex() < 0 || q.answerIndex() >= q.options().size()){
                throw new IllegalStateException(
                        "The AI marked an answer that doesn't exist. Please try again.");

            }
        }
        return quiz;

    }


}
