// Test script for ReconWizard AI Chatbot
// Run with: node test-chatbot.js

import fetch from 'node-fetch';

const API_ENDPOINT = 'http://localhost:3001/api/chat';

async function testChatbot(message) {
  console.log(`\n🧪 Testing: "${message}"\n`);
  
  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();
    
    if (data.status === 'success') {
      console.log('✅ Success!');
      console.log(`📝 Model: ${data.data.model}`);
      console.log(`💬 Response:\n${data.data.response}\n`);
      console.log('─'.repeat(80));
    } else {
      console.error('❌ Error:', data.message);
    }
  } catch (error) {
    console.error('❌ Request failed:', error.message);
  }
}

async function runTests() {
  console.log('🤖 ReconWizard AI Chatbot Test Suite\n');
  console.log('Testing connection to:', API_ENDPOINT);
  console.log('═'.repeat(80));

  // Test 1: Simple greeting
  await testChatbot('Hello! What can you help me with?');

  // Test 2: OSINT question
  await testChatbot('What is OSINT and why is it important?');

  // Test 3: Tool-specific question
  await testChatbot('How do I use Shodan to find vulnerable devices?');

  // Test 4: Security best practices
  await testChatbot('What are the top 5 security best practices for web applications?');

  // Test 5: ReconWizard-specific
  await testChatbot('How do I get started with ReconWizard?');

  console.log('\n✨ All tests completed!');
}

runTests();
