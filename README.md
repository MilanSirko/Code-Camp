<div align="center">
 
<img src="images/{ (1).png" alt="Code Camp logo" width="140" />
 
# Code Camp
 
**Write and run code right in your browser.**
 
Pick a coding challenge, solve it in the built-in editor and see the output instantly.<br />
No installation needed.
 
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![C#](https://img.shields.io/badge/API-C%23-512BD4)
![Supabase](https://img.shields.io/badge/database-Supabase-3FCF8E?logo=supabase&logoColor=white)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)
 
[Live app](https://code-camp-web.vercel.app/) · [Report a bug](https://github.com/MilanSirko/Code-Camp/issues/ne) · [Request a feature](https://github.com/MilanSirko/Code-Camp/issues/new)
 
<br />
 
<img src="images/home.png" alt="Challenge list" width="90%" />
 
<br /><br />
 
 
</div>
 
---
 
## Table of contents
 
- [About](#about)
- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [FAQ](#faq)
 
## About
 
Code Camp is a coding practice platform inspired by sites like LeetCode. It removes the setup work: no local editor or project configuration is needed to start practising. Open a challenge, write code, run it and learn from the output.
 
It is built for students and self-taught developers who want a simple, distraction-free place to practise.
 
## Features
 
- **Challenge library**: browse coding tasks and pick one.
- **Built-in editor**: write your solution next to the task description.
- **Run code**: execute it and read the output without leaving the page.

<img src="images/editor.png" alt="Code editor" width="90%" />
 
> Code Camp does not check solutions automatically yet. You run your code and verify the output yourself.
 
## How it works
 
1. **Choose** a challenge from the list.
2. **Read** the task description.
3. **Write** your solution in the editor.
4. **Run** it and check the output.
5. **Improve** your code and run it again.
 
## Tech stack
 
| Layer    | Technology            |
| -------- | --------------------- |
| Frontend | HTML, CSS, JavaScript |
| API      | C#                    |
| Database | Supabase (PostgreSQL) |
 
## Getting started
 
### Prerequisites
 
- [.NET SDK](https://dotnet.microsoft.com/download)
- A [Supabase](https://supabase.com) project
 
### Setup
 
```bash
git clone https://github.com/MilanSirko/YOUR-REPO.git
cd YOUR-REPO
```
 
Set your Supabase credentials as environment variables:
 
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-key
```
 
Start the API:
 
```bash
dotnet run --project YOUR-API-FOLDER
```
 
Then open the frontend in your browser.
 
## Roadmap
 
- [ ] Automatic solution checking with test cases
- [ ] User progress tracking
- [ ] Difficulty levels and filters
 
## Contributing
 
Pull requests are welcome. For larger changes, please open an issue first.
 
1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push the branch: `git push origin feature/my-feature`
5. Open a pull request and describe what changed and why.
 
Found a bug? Open an issue with the steps to reproduce it, what you expected and what happened.
 
## FAQ
 
**Is my solution graded?**<br />
Not yet. Code Camp runs your code and shows the output; you verify the result.
 
**Do I need to install anything to use it?**<br />
No. It runs in the browser. Installation is only needed for local development.
