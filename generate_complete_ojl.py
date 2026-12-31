import io, pypdf
from reportlab.pdfgen import canvas
from reportlab.lib import colors

input_pdf_path = "/Users/vlikhithanjaligmail.com/.gemini/antigravity/brain/dc6d1d9a-6951-42e8-8b1f-3c021cc624ae/.user_uploaded/media_1795614860940_07dbdc98.pdf"
output_pdf_path = "/Users/vlikhithanjaligmail.com/Desktop/Repoglance/RepoGlance_OJL_Logbook.pdf"

days_17_to_25 = [
    {
        "day": 17,
        "date": "27 October 2026",
        "my_space": "Project focus: Dataset Analysis Planning. Identifying research hypotheses and data dimensions for repository complexity evaluation.",
        "tasks": "Formulated the analysis framework for exploring public GitHub repository datasets. Defined key analytical questions regarding repository size, star counts, fork patterns, and open-issue ratios. Outlined target schemas and data fields required from GitHub repositories.",
        "learnings": "Structuring clear research questions prior to data collection prevents scope creep and focuses feature engineering on actionable health metrics.",
        "tools": "PRD document; VS Code; Google Sheets; Web browser",
        "achievements": "Finalized the 500-repository dataset analysis plan and research schema."
    },
    {
        "day": 18,
        "date": "28 October 2026",
        "my_space": "Project focus: Metric Relationship Research. Exploring correlations between vanity popularity signals and actual software maintenance velocity.",
        "tasks": "Investigated relationships between repository popularity metrics (stars, watchers) and maintenance health signals (commit freshness, issue turnaround). Analyzed why high star counts do not inherently indicate active code maintenance and why multi-dimensional evaluation is essential.",
        "learnings": "Popularity signals represent historical awareness rather than current project health; correlation between stars and active maintenance must not be assumed as causation.",
        "tools": "Research papers; GitHub Explorer; Jupyter Notebook notes",
        "achievements": "Documented metric divergence findings between popularity and maintenance velocity."
    },
    {
        "day": 19,
        "date": "29 October 2026",
        "my_space": "Project focus: Data Preparation & Preprocessing Strategy. Designing cleaning workflows for missing attributes and inconsistent repository telemetry.",
        "tasks": "Evaluated data hygiene strategies for handling missing repository values, disabled issue trackers, zero-fork repositories, and archived projects. Designed standardization schemas for timestamps and numeric metrics to avoid null-reference runtime exceptions.",
        "learnings": "Preprocessing raw repository records with dynamic fallback strategies ensures downstream scoring formulas compute reliably without artificial zero-penalty distortions.",
        "tools": "VS Code; Python data notes; CSV dataset draft",
        "achievements": "Defined data cleaning guidelines and missing-value imputation rules."
    },
    {
        "day": 20,
        "date": "30 October 2026",
        "my_space": "Project focus: GitHub REST API Technical Feasibility. Assessing API rate boundaries, authentication headers, and response payload structures.",
        "tasks": "Conducted technical analysis of the GitHub REST API v3 endpoints. Studied unauthenticated rate limits (60 req/hr), response headers (X-RateLimit-Remaining, X-RateLimit-Reset), and payload JSON schemas for /repos/{owner}/{repo} and issue turnaround data.",
        "learnings": "Understanding rate limit boundaries early drives the architectural need for client-side caching and backend proxy fallbacks.",
        "tools": "Postman; GitHub REST API Documentation; Chrome DevTools",
        "achievements": "Validated GitHub API endpoint structures and response payload latency."
    },
    {
        "day": 21,
        "date": "02 November 2026",
        "my_space": "Project focus: Full Project Work Breakdown & Phase Planning. Decomposing project deliverables into staged milestones across architecture, data, and UI.",
        "tasks": "Structured the comprehensive RepoGlance project roadmap into sequential phases: environment setup, extension manifest design, health scoring engine, data visualization, web dashboard, and end-to-end integration. Established internal milestone timelines.",
        "learnings": "Decomposing a full-stack developer tool into modular milestones enables incremental verification and isolated unit testing.",
        "tools": "Project roadmap template; VS Code; Markdown documentation",
        "achievements": "Completed RepoGlance multi-phase project work breakdown structure."
    },
    {
        "day": 22,
        "date": "03 November 2026",
        "my_space": "Project focus: PRD Refinement & Technical Alignment. Harmonizing functional requirements, mathematical formulas, and delivery specifications.",
        "tasks": "Re-examined and refined the Product Requirements Document (PRD). Aligned the scoring formula weights (Freshness 35%, Resolution 30%, Turnaround 25%, Community 10%) with stakeholder requirements and verified consistency with planned frontend components.",
        "learnings": "Maintaining synchronization between technical specifications and mathematical algorithm definitions avoids costly refactoring during later development stages.",
        "tools": "PRD document; Word processor; Algorithm notes",
        "achievements": "Finalized and submitted PRD for academic and mentor review."
    },
    {
        "day": 23,
        "date": "04 November 2026",
        "my_space": "Project focus: GitHub Workspace Setup & Version Control Strategy. Initializing repository structure, branching conventions, and contribution workflows.",
        "tasks": "Initialized the RepoGlance GitHub repository. Configured .gitignore, directory tree (/frontend, /backend, /analysis, /extension), and established branching and commit message conventions for structured collaboration and artifact tracking.",
        "learnings": "Establishing an organized directory hierarchy and clean version control workflows from inception prevents file collisions and messy dependency trees.",
        "tools": "Git; GitHub; VS Code; Terminal",
        "achievements": "Configured project GitHub repository and established development workflow."
    },
    {
        "day": 24,
        "date": "05 November 2026",
        "my_space": "Project focus: Milestone Presentation Preparation. Structuring the first month project review presentation covering problem space, architecture, and goals.",
        "tasks": "Created the 1st Month Milestone Presentation deck. Synthesized project objectives, problem statement, market research, proposed architecture, and current planning progress into clear, professional visual slides for academic evaluation.",
        "learnings": "Communicating technical complexity effectively requires distilling complex scoring formulas and multi-tier architectures into intuitive visual diagrams.",
        "tools": "Presentation software; Canva / Google Slides; Diagramming tools",
        "achievements": "Prepared first-month project milestone slide deck."
    },
    {
        "day": 25,
        "date": "06 November 2026",
        "my_space": "Project focus: Milestone Video Recording & Submission. Recording technical demonstration and walkthrough of project planning, PRD, and repository setup.",
        "tasks": "Recorded and edited the 1st Month Project Milestone Video explaining RepoGlance's core value proposition, problem statement, architectural blueprint, and planned Chrome extension integration. Submitted milestone video and artifacts via student portal.",
        "learnings": "Articulating engineering decisions in a video walkthrough sharpens technical communication and helps validate project scope against user expectations.",
        "tools": "Screen recorder; Microphone; Polaris Student Portal",
        "achievements": "Successfully submitted 1st Month Project Milestone Video and deliverables."
    }
]

days_36_to_40 = [
    {
        "day": 36,
        "date": "20 November 2026",
        "my_space": "Project focus: Production Build & Background Service Daemonization. Configuring resilient startup scripting and production process management for independent backend and frontend services.",
        "tasks": "Developed start_background.sh and stop.sh to manage detached execution of the Flask REST API and Vite frontend. Configured logging pipelines redirecting stdout/stderr to backend.log and frontend.log with process ID tracking. Verified clean process shutdown without port collisions.",
        "learnings": "Daemonizing background development servers with explicit PID management prevents port conflicts on ports 5001 and 3000 during automated testing and evaluation workflows.",
        "tools": "VS Code; Bash scripting; nohup; Process management; macOS shell",
        "achievements": "Implemented background orchestration scripts with automated PID tracking."
    },
    {
        "day": 37,
        "date": "21 November 2026",
        "my_space": "Project focus: Rate Limit Handling & Caching Optimization. Hardening client and server layers against GitHub unauthenticated API rate limits through localized in-memory and browser caching.",
        "tasks": "Enhanced backend/app.py with in-memory caching and response header monitoring for GitHub REST API rate limits (x-ratelimit-remaining, x-ratelimit-reset). Implemented graceful fallback in extension/content.js and frontend client to serve pre-computed benchmark metrics on HTTP 403.",
        "learnings": "Implementing hierarchical caching across browser local storage and backend proxies ensures responsive UI interactions even under unauthenticated GitHub API quota constraints.",
        "tools": "Python Flask; Chrome Storage API; REST API headers; JavaScript",
        "achievements": "Achieved zero-crash rate limit resilience with automated cache fallbacks."
    },
    {
        "day": 38,
        "date": "23 November 2026",
        "my_space": "Project focus: Multi-Theme Styling & GitHub SPA Navigation. Refining Chrome Extension DOM injection to seamlessly adapt to GitHub's native light and dark themes across Turbo page swaps.",
        "tasks": "Refined extension/styles.css using CSS custom properties matching GitHub Primer design tokens. Updated extension/content.js MutationObserver and event listeners (turbo:load, turbo:render, pjax:end) to ensure the RepoGlance health scorecard retains styling across dynamic navigations.",
        "learnings": "Observing DOM mutations alongside Turbo frame transitions prevents scorecard duplication or stale widget states during asynchronous client-side routing on GitHub.",
        "tools": "Manifest V3; CSS3 Primer tokens; DOM MutationObserver; JavaScript",
        "achievements": "Flawless extension UI integration across GitHub light and dark modes."
    },
    {
        "day": 39,
        "date": "24 November 2026",
        "my_space": "Project focus: End-to-End System Validation & Live Benchmarking. Conducting rigorous cross-component testing across popular public repositories to verify scoring precision and UI responsiveness.",
        "tasks": "Conducted comprehensive end-to-end testing across 15 diverse public GitHub repositories (including React, Vue, Tensorflow, and archived projects). Verified health grade boundaries, radar charts rendering in React dashboard, and scorecard badge injection across multiple screen viewports.",
        "learnings": "Validating real-world repositories with edge-case attributes (such as 0 forks or extreme issue counts) confirms mathematical stability and fairness of the scoring algorithm.",
        "tools": "Google Chrome; React DevTools; Vite; REST API Client; Pytest",
        "achievements": "Successfully benchmarked 15 live repositories with 100% calculation consistency."
    },
    {
        "day": 40,
        "date": "25 November 2026",
        "my_space": "Project focus: Documentation, Codebase Packaging & Milestone Review. Finalizing technical documentation, developer onboarding guides, and packaging the complete RepoGlance ecosystem for evaluation.",
        "tasks": "Updated README.md with comprehensive viva answers, architecture diagrams, and step-by-step setup guides. Cleaned up code comments across backend and frontend modules, verified linting standards, and performed final review of the RepoGlance deliverables up to November 25.",
        "learnings": "Clear architectural documentation and structured project presentation significantly enhance technical evaluation and viva readiness.",
        "tools": "Markdown; VS Code; Git; RepoGlance full stack ecosystem",
        "achievements": "Finalized comprehensive project documentation and completed milestone deliverables."
    }
]

def wrap_text(c, text, font_name, font_size, max_width):
    c.setFont(font_name, font_size)
    words = text.split()
    lines, curr_line = [], []
    for word in words:
        test_line = ' '.join(curr_line + [word])
        if c.stringWidth(test_line, font_name, font_size) <= max_width:
            curr_line.append(word)
        else:
            if curr_line:
                lines.append(' '.join(curr_line))
            curr_line = [word]
    if curr_line:
        lines.append(' '.join(curr_line))
    return lines

def create_journal_overlay(entry, include_pill=False):
    packet = io.BytesIO()
    can = canvas.Canvas(packet, pagesize=(594.96, 842.25))
    
    if include_pill:
        pill_cmyk = colors.CMYKColor(0.008, 0.416, 0.934, 0.098)
        can.setFillColor(pill_cmyk)
        can.roundRect(48.5, 778.2, 498.85, 35.55, 17.77, stroke=0, fill=1)
        
        can.setFillColor(colors.white)
        can.setFont("Helvetica-Bold", 17)
        can.drawCentredString(297.48, 790.0, f"DAILY ACTIVITY JOURNAL – Day {entry['day']}")
    
    can.setFillColor(colors.HexColor('#1a1a1a'))
    can.setFont('Helvetica', 8.5)
    can.drawString(92.0, 748.0, entry["date"])
    
    y = 641.5
    for line in wrap_text(can, entry["my_space"], 'Helvetica', 8.4, 490):
        can.drawString(52.0, y, line)
        y -= 11.5
        
    y = 453.8
    for line in wrap_text(can, entry["tasks"], 'Helvetica', 8.2, 490):
        can.drawString(52.0, y, line)
        y -= 11.0
        
    y = 295.8
    for line in wrap_text(can, entry["learnings"], 'Helvetica', 8.2, 490):
        can.drawString(52.0, y, line)
        y -= 11.0
        
    y = 170.2
    for line in wrap_text(can, entry["tools"], 'Helvetica', 7.8, 240):
        can.drawString(52.0, y, line)
        y -= 10.0
        
    y = 170.2
    for line in wrap_text(can, entry["achievements"], 'Helvetica', 7.5, 225):
        can.drawString(326.0, y, line)
        y -= 9.5
        
    can.save()
    packet.seek(0)
    return pypdf.PdfReader(packet).pages[0]

writer = pypdf.PdfWriter()

# 1. Add Front matter & Days 1 to 16 (0-indexed 0 to 22)
reader1 = pypdf.PdfReader(input_pdf_path)
for i in range(23):
    writer.add_page(reader1.pages[i])

# 2. Add Days 17 to 25 (9 fresh pages cloned from blank templates)
for idx, entry in enumerate(days_17_to_25):
    fresh_reader = pypdf.PdfReader(input_pdf_path)
    p = writer.add_page(fresh_reader.pages[34]) # fresh blank page
    overlay = create_journal_overlay(entry, include_pill=True)
    p.merge_page(overlay)

# 3. Add Days 26 to 35 (0-indexed 24 to 33)
reader2 = pypdf.PdfReader(input_pdf_path)
for i in range(24, 34):
    writer.add_page(reader2.pages[i])

# 4. Add Days 36 to 40 (0-indexed 34 to 38)
for idx, entry in enumerate(days_36_to_40):
    reader3 = pypdf.PdfReader(input_pdf_path)
    p = writer.add_page(reader3.pages[34 + idx])
    overlay = create_journal_overlay(entry, include_pill=False)
    p.merge_page(overlay)

# 5. Add Days 41 onwards, Supervisor Feedback & Back cover (0-indexed 39 to end)
reader4 = pypdf.PdfReader(input_pdf_path)
for i in range(39, len(reader4.pages)):
    writer.add_page(reader4.pages[i])

with open(output_pdf_path, "wb") as f:
    writer.write(f)

print(f"Generated {len(writer.pages)} pages successfully.")
