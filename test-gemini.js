const cp = require("child_process");

async function testGeminiSpawn() {
  return new Promise((resolve) => {
    // Passes the prompt securely as an argument
    const prompt = "Please say exactly 'hello world' and nothing else.";
    const stdinContent = "This is dummy diff content via stdin";

    console.log(`Executing: gemini --skip-trust -p "${prompt}"`);
    
    // Spawn bypasses the shell, avoiding quote escape issues
    const child = cp.spawn("gemini", ["--skip-trust", "-p", prompt]);
    let summary = "";
    
    child.stdout.on("data", (data) => summary += data.toString());
    
    child.stderr.on("data", (data) => {
      console.error(`[gemini STDERR]: ${data.toString()}`);
    });
    
    child.on("close", (code) => {
      console.log(`\n[gemini] Process closed with code: ${code}`);
      if (code === 0 && summary.trim()) {
        resolve(summary.trim());
      } else {
        resolve(null);
      }
    });
    
    child.on("error", (err) => {
      console.error(`[gemini ERROR]: Failed to start process - ${err.message}`);
      resolve(null);
    });

    // Pipe context into stdin
    child.stdin.write(stdinContent);
    child.stdin.end();
  });
}

async function runTests() {
  console.log("=== Testing gemini via cp.spawn ===");
  const result = await testGeminiSpawn();
  console.log(`Result from gemini:\n${result || "NO RESULT"}\n`);
}

runTests();
