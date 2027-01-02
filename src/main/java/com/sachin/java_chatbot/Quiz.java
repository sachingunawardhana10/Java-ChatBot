package com.sachin.java_chatbot;

import java.util.List;

// A whole quiz: its topic and a list of questions. Spring ai fills it
public record Quiz(String topic, List<QuizQuestion> questions){}

