use std::process::{Child, Command};
use std::time::Duration;

const AGENT_SERVER_PORT: u16 = 9527;

pub fn spawn_agent_server() -> Option<Child> {
    // Resolve the server directory relative to the Cargo manifest
    let manifest_dir = std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default();
    let project_root = std::path::Path::new(&manifest_dir)
        .parent()  // src-tauri/
        .and_then(|p| p.parent())  // desktop/
        .and_then(|p| p.parent())  // apps/
        .and_then(|p| p.parent()); // project root

    let server_dir = project_root.map(|p| p.join("apps").join("server"));

    let server_dir = match server_dir {
        Some(dir) if dir.exists() => dir,
        _ => {
            eprintln!("[AgentCopilot] Server directory not found");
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
