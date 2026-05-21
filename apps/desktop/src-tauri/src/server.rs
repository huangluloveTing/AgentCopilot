use std::process::{Child, Command};
use std::time::Duration;

const AGENT_SERVER_PORT: u16 = 9527;

pub fn spawn_agent_server() -> Option<Child> {
    // Check if server is already running on the port
    let health_url = format!("http://localhost:{}/health", AGENT_SERVER_PORT);
    if ureq::get(&health_url).call().is_ok() {
        println!("[AgentCopilot] Agent Server already running on port {}", AGENT_SERVER_PORT);
        return None;
    }

    let manifest_dir = std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default();
    let manifest = std::path::Path::new(&manifest_dir);

    // Try multiple paths to find the server directory
    let candidates = vec![
        // Path 1: From src-tauri/, go up to desktop/ then over to apps/server/
        manifest.join("..").join("..").join("..").join("apps").join("server"),
        // Path 2: From src-tauri/, go up 2 levels then ../server/
        manifest.join("..").join("..").join("server"),
        // Path 3: From cwd (which is src-tauri/ in dev mode)
        manifest.join("..").join("..").join("..").join("..").join("apps").join("server"),
    ];

    let server_dir = candidates.iter().find(|p| p.exists());

    let server_dir = match server_dir {
        Some(dir) => dir,
        None => {
            eprintln!("[AgentCopilot] Server directory not found. Tried:");
            for c in &candidates {
                eprintln!("  {}", c.display());
            }
            return None;
        }
    };

    println!(
        "[AgentCopilot] Starting Agent Server from {}",
        server_dir.display()
    );

    let child = Command::new("bun")
        .args(["run", "src/index.ts"])
        .current_dir(&server_dir)
        .stdout(std::process::Stdio::inherit())
        .stderr(std::process::Stdio::inherit())
        .spawn();

    let mut child = match child {
        Ok(c) => c,
        Err(e) => {
            eprintln!("[AgentCopilot] Failed to start Agent Server: {}", e);
            return None;
        }
    };

    wait_for_server(&mut child);

    Some(child)
}

fn wait_for_server(child: &mut Child) {
    let url = format!("http://localhost:{}/health", AGENT_SERVER_PORT);

    for i in 0..30 {
        std::thread::sleep(Duration::from_millis(200));

        match child.try_wait() {
            Ok(Some(status)) => {
                eprintln!(
                    "[AgentCopilot] Agent Server exited early: {:?}",
                    status
                );
                return;
            }
            Ok(None) => {}
            Err(e) => {
                eprintln!("[AgentCopilot] Error checking server: {}", e);
                return;
            }
        }

        match ureq::get(&url).call() {
            Ok(_) => {
                println!(
                    "[AgentCopilot] Agent Server ready on port {} (attempt {})",
                    AGENT_SERVER_PORT,
                    i + 1
                );
                return;
            }
            Err(_) => {}
        }
    }

    eprintln!("[AgentCopilot] Agent Server did not become ready within timeout");
}
