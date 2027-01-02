package com.sachin.java_chatbot;

import java.util.List;

public record QuizQuestion (
    String question,
    List<String> options,
    int answerIndex,
    String explanation){}

