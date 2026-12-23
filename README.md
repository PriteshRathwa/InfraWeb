# InfraWeb

A responsive personal portfolio for Pritesh Rathwa, focused on networking, systems administration, cloud infrastructure, security, and automation. Built with HTML, CSS, and vanilla JavaScript.

**Live website:** [pritesh.cloud](https://pritesh.cloud)

## Features

- Portfolio sections for profile, skills, projects, education, and contact
- Linux-inspired startup sequence and interactive terminal
- Interactive skill tree with editable skill data
- Game Arena with:
  - IPv4 subnet calculator and timed subnetting challenge
  - Broken Server troubleshooting scenarios
  - TCP/IP packet journey visualization
  - Interactive Azure infrastructure map
- Responsive layout and reduced-motion support

## Project structure

```text
.
├── index.html
├── subnet-arena.html
├── assets/
│   ├── css/styles.css
│   └── js/
├── Dockerfile
└── .github/workflows/deploy.yml
```

The portfolio homepage is `index.html`; interactive networking labs are on `subnet-arena.html`. Skill tree content is maintained in `assets/js/skill-tree.js`.

## Run locally

You can open `index.html` directly, or serve the project locally:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Run with Docker

Build and start the Nginx container:

```bash
docker build -t infraweb .
docker run --rm -p 8080:80 infraweb
```

Then visit [http://localhost:8080](http://localhost:8080). The container serves HTTP on port 80; configure HTTPS at a reverse proxy or load balancer if deploying it publicly.

## Automated deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` runs on pushes to `main`. It builds and publishes a container image to GitHub Container Registry (GHCR), then connects to the configured Azure VM over SSH to deploy it. The deployment binds the container to `127.0.0.1:8081`, checks the site response, and attempts to restore the previous image if deployment fails.

Add these **GitHub Actions repository secrets** under **Settings → Secrets and variables → Actions**. Store the actual values in GitHub, not in this repository:

- `AZURE_VM_HOST` — VM hostname or address
- `AZURE_VM_USER` — SSH login user
- `AZURE_VM_SSH_PORT` — configured SSH port
- `AZURE_VM_SSH_KEY` — private key used by the workflow
- `AZURE_VM_KNOWN_HOSTS` — pinned SSH host key entry

The VM must have Docker installed and be able to pull the published GHCR image. Make the package public or configure registry authentication on the VM. Configure the VM's reverse proxy to send traffic to `127.0.0.1:8081` for the deployed site.

## Security notes

- Never commit SSH keys, access tokens, passwords, `.env` files, or other credentials.
- Keep deployment credentials in GitHub Actions secrets.
- Review simulated IP addresses and infrastructure details before publishing if they correspond to real private network information.
- The SSH port shown in the troubleshooting game is part of a simulation and may differ from the live server configuration.
