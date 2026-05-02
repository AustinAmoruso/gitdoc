const cp = require("child_process");

async function testProvider(provider) {
  return new Promise((resolve) => {
    const prompt = "Please say exactly 'hello world' and nothing else.";
    const args = provider === "antigravity" ? ["chat", "-m", "ask", "Say hello world", "-"] : [];
    
    console.log(`Testing provider: ${provider} with args: ${args.join(" ")}`);
    const child = cp.spawn(provider, args);
    let summary = "";
    
    child.stdout.on("data", (data) => summary += data.toString());
    child.stderr.on("data", (data) => console.error(`[${provider} STDERR]: ${data.toString()}`));
    
    child.on("close", (code) => {
      console.log(`[${provider}] Process closed with code: ${code}`);
      if (code === 0 && summary.trim()) {
        resolve(summary.trim());
      } else {
        resolve(null);
      }
    });
    
    child.on("error", (err) => {
      console.error(`[${provider} ERROR]: Failed to start process - ${err.message}`);
      resolve(null);
    });

    child.stdin.write(prompt);
    child.stdin.end();
  });
}

async function runTests() {
  console.log("=== Testing antigravity ===");
  const antiResult = await testProvider("antigravity");
  console.log(`Result from antigravity:\n${antiResult || "NO RESULT"}\n`);

  console.log("=== Testing gemini-cli ===");
  const geminiResult = await testProvider("gemini-cli");
  console.log(`Result from gemini-cli:\n${geminiResult || "NO RESULT"}\n`);
}

runTests();
