import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/database';
import { User } from './models/User.model';
import { Category } from './models/Category.model';
import { Blog } from './models/Blog.model';
import { Comment } from './models/Comment.model';

const password = 'DemoPass123!';

const authors = [
  { name: 'Ananya Rao', email: 'ananya.rao@blogsphere.demo', profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop', bio: 'Engineering student exploring AI, developer tools, and the craft of learning.' },
  { name: 'Rahul Sharma', email: 'rahul.sharma@blogsphere.demo', profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop', bio: 'Frontend developer writing about JavaScript, React, and building products that feel good to use.' },
  { name: 'Priya Nair', email: 'priya.nair@blogsphere.demo', profileImage: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=160&h=160&fit=crop', bio: 'Python learner and data enthusiast turning small experiments into useful systems.' },
  { name: 'Arjun Mehta', email: 'arjun.mehta@blogsphere.demo', profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop', bio: 'Backend engineer interested in databases, distributed systems, and pragmatic architecture.' },
  { name: 'Kavya Reddy', email: 'kavya.reddy@blogsphere.demo', profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&h=160&fit=crop', bio: 'Career mentor helping early developers make their work visible and their next step clearer.' },
  { name: 'Dev Kumar', email: 'dev.kumar@blogsphere.demo', profileImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&h=160&fit=crop', bio: 'Security-minded builder documenting lessons from hackathons and production web apps.' },
];

const imageUrls = {
  ai: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1400&h=800&fit=crop',
  web: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1400&h=800&fit=crop',
  python: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=1400&h=800&fit=crop',
  git: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=1400&h=800&fit=crop',
  career: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1400&h=800&fit=crop',
  security: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1400&h=800&fit=crop',
  database: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1400&h=800&fit=crop',
  student: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1400&h=800&fit=crop',
};

const articleContent = (
  intro: string,
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>,
  example: string,
  conclusion: string,
  code?: string,
): string => {
  const sectionMarkup = sections.map(({ heading, paragraphs, bullets }) => `
    <h2>${heading}</h2>
    ${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('')}
    ${bullets ? `<ul>${bullets.map((bullet) => `<li>${bullet}</li>`).join('')}</ul>` : ''}
  `).join('');

  return `<p>${intro}</p>${sectionMarkup}<h2>A practical way to apply this</h2><p>${example}</p>${code ? `<pre><code>${code}</code></pre>` : ''}<h2>Conclusion</h2><p>${conclusion}</p>`;
};

const articles = [
  {
    title: '10 AI Tools Every Engineering Student Should Know in 2026', excerpt: 'A practical guide to AI tools that can help engineering students learn faster, build projects, and stay productive.', category: 'AI & Machine Learning', author: 'Ananya Rao', tags: ['AI', 'Students', 'Productivity', 'Tools'], image: imageUrls.ai, views: 2400, likes: 184, comments: ['The note-taking workflow is the one I needed before exams.', 'Great distinction between using AI as a tutor and using it as a shortcut.'],
    content: articleContent('AI tools are becoming part of the everyday engineering toolkit, but the useful question is not whether a student should use AI. It is how to use it without giving away the thinking that makes an engineer valuable. The best tools shorten feedback loops, explain unfamiliar ideas, and make repetitive work less expensive.', [
      { heading: '1. Start with a learning assistant', paragraphs: ['A conversational model is useful when you ask it to compare two ideas, generate a counterexample, or review your explanation. Ask for hints before asking for a solution. That small change keeps the difficult part of the work in your hands.', 'For algorithms, paste your attempted approach and request test cases that would break it. For circuits or systems, ask the assistant to name assumptions you have left unstated. The goal is a sharper mental model, not a prettier answer.'], bullets: ['Use it to generate questions, not just answers.', 'Ask for uncertainty and alternative approaches.', 'Verify factual claims with documentation or a textbook.'] },
      { heading: '2. Make coding feedback immediate', paragraphs: ['AI coding assistants are strongest when the task is narrow and the surrounding code is visible. They can suggest a test, explain an error, or turn a repetitive transformation into a small function. They are much less reliable when asked to design an entire unfamiliar system in one prompt.', 'Keep suggestions reviewable. Read every generated line, run the tests, and ask why a dependency or abstraction was introduced. Students who practice this review habit build judgment faster than students who merely accept autocomplete.'] },
      { heading: '3. Build a personal research loop', paragraphs: ['Tools for transcription, literature search, diagrams, and spaced repetition can turn scattered study time into a system. Capture the question, the source, and the next experiment. A weekly review is more valuable than collecting another dozen browser tabs.', 'Privacy matters too. Do not upload private coursework, credentials, or unpublished research to a service without understanding its data policy. Responsible tool use is part of engineering practice.'] },
    ], 'For a machine-learning class, keep a small notebook with three columns: concept, plain-language explanation, and a tiny experiment. Use an AI assistant to challenge the explanation, then run the experiment yourself. This makes the tool part of a feedback loop rather than an answer vending machine.', 'AI is most useful to students who remain active authors of their work. Choose a few tools, give them narrow jobs, and spend the saved time on experiments, conversations, and careful review.'),
  },
  {
    title: 'React vs Next.js: What Should You Learn First?', excerpt: 'Understand the difference between React and Next.js and learn when you should use each one.', category: 'Web Development', author: 'Rahul Sharma', tags: ['React', 'Next.js', 'JavaScript', 'Web Development'], image: imageUrls.web, views: 1980, likes: 151, comments: ['This finally explained the relationship without making either tool sound obsolete.', 'The routing example makes the choice much clearer.'],
    content: articleContent('React and Next.js are often presented as competitors, but that framing creates unnecessary confusion for people learning modern web development. React is a UI library. Next.js is a framework that uses React and adds conventions for routing, rendering, data access, and deployment.', [
      { heading: 'React is the foundation', paragraphs: ['React teaches the ideas that appear everywhere: components, props, state, events, effects, and composition. A small React app can run entirely in the browser and give you a clear place to practice those fundamentals.', 'Learn JavaScript alongside it. Destructuring, array methods, modules, promises, and browser APIs will make React code easier to understand. Skipping those basics often makes framework errors feel mysterious.'], bullets: ['Build a form with controlled inputs.', 'Render a list from fetched data.', 'Split a page into components with clear responsibilities.'] },
      { heading: 'Next.js solves application problems', paragraphs: ['Once a React application has several pages, you need decisions about routing, metadata, loading states, server rendering, and asset handling. Next.js supplies conventions for those problems, so a team can spend less time assembling infrastructure.', 'The tradeoff is that Next.js introduces server and client boundaries. You need to understand where code runs, how data is fetched, and when a component must be interactive. Those concepts are easier after basic React feels comfortable.'] },
      { heading: 'A sensible learning order', paragraphs: ['Start with React in a small project, then move to Next.js when you want a complete product. Rebuild the same project twice: first as a client-rendered React app, then with Next routing and server-rendered pages. The comparison makes the framework useful instead of magical.', 'Do not wait until you know every React API. A focused project with a list, form, loading state, and error state is enough to begin exploring Next.js.'] },
    ], 'Build a notes app in React, then add a public article route, metadata, and a server-side data request in Next.js. Keep a short README describing what changed. Explaining the tradeoffs is a stronger test than memorizing definitions.', 'Learn React as the language of your interface and Next.js as a set of application decisions. Neither replaces the other, and learning them in that order gives you a useful mental model for both.', `export default function ArticlePage() {\n  return <main><h1>Readable interfaces start with good structure</h1></main>;\n}`),
  },
  {
    title: 'Python Projects That Actually Improve Your Coding Skills', excerpt: 'Skip the boring tutorials. Here are practical Python projects that help you understand programming by building real things.', category: 'Programming', author: 'Priya Nair', tags: ['Python', 'Projects', 'Beginners'], image: imageUrls.python, views: 1760, likes: 139, comments: ['The log analyzer is a great project after the usual todo list.', 'I am going to add tests before adding more features.'],
    content: articleContent('Tutorials are good at showing what a language can do, but projects are where programming becomes a habit. The best beginner projects are small enough to finish and open-ended enough to require decisions. You learn more from changing a working program than from copying a perfect one.', [
      { heading: 'Build a command-line habit tracker', paragraphs: ['A habit tracker teaches file I/O, dates, input validation, and the discipline of designing a tiny data format. Start with a text file or JSON document. Add commands for recording a habit, listing a week, and showing a simple streak.', 'When the first version works, write tests for invalid dates and missing files. This is the moment the project becomes engineering practice rather than a script that happened to run.'], bullets: ['Keep the first interface boring and dependable.', 'Use functions that can be tested without terminal input.', 'Write down one limitation before adding the next feature.'] },
      { heading: 'Analyze a real log file', paragraphs: ['A log analyzer teaches string processing, dictionaries, regular expressions, and performance awareness. Count response statuses, group errors by endpoint, and print the slowest requests. Use a sample file that resembles a real system, not a random list of words.', 'This project also teaches you to ask what the data means. A large number of errors could indicate a busy endpoint, a broken client, or a logging change. Code produces numbers; interpretation gives them value.'] },
      { heading: 'Make a small API client', paragraphs: ['Pick a public API and build a command-line client with retries, timeouts, and cached responses. You will learn HTTP, JSON, environment variables, and the difference between a network failure and a bad response.', 'Add one feature at a time and commit after each meaningful change. A project history makes your growth visible and gives you a place to practice debugging regressions.'] },
    ], 'Choose a project that solves a mild annoyance in your own week. Keep a version-one checklist with no more than five items, then show the result to another person. Their first confused question will reveal the next useful improvement.', 'The point of a beginner project is not originality. It is repeated contact with decisions: naming, validation, errors, tests, and tradeoffs. Finish something small, then make it better in public.', `def summarize_statuses(lines):\n    return {status: sum(1 for line in lines if status in line)\n            for status in ("200", "404", "500")}`),
  },
  {
    title: 'How I Built My First Full-Stack Application', excerpt: 'A beginner-friendly journey through building a complete application from frontend to database.', category: 'Web Development', author: 'Arjun Mehta', tags: ['Full Stack', 'React', 'Node.js', 'MongoDB'], image: imageUrls.web, views: 2210, likes: 167, comments: ['The advice to keep the first API boring is excellent.', 'I made the same auth mistake and wish I had read this sooner.'],
    content: articleContent('My first full-stack application began as a simple idea: users should be able to create and share short project notes. The final version had authentication, a database, and a responsive interface, but the biggest lessons came from the seams between those parts.', [
      { heading: 'Start with one complete path', paragraphs: ['Instead of building every screen first, I made registration, login, and one protected create request work end to end. That path exposed decisions about validation, token storage, error responses, and what the frontend should show while the request was pending.', 'A vertical slice is less glamorous than a collection of polished pages, but it reveals integration problems early. A button is not finished until the API, database, and error state agree about its behavior.'], bullets: ['Define request and response shapes before styling.', 'Return useful status codes and messages.', 'Test the unhappy path deliberately.'] },
      { heading: 'Keep the database model honest', paragraphs: ['MongoDB made it easy to start with flexible documents, but flexibility is not a substitute for relationships. I wrote down which fields were required, which records referenced users, and which actions needed ownership checks.', 'Indexes mattered once search and feeds grew. Even in a small project, an index is a statement about how the application will ask questions. Review those questions as features change.'] },
      { heading: 'Treat the interface as a system', paragraphs: ['Loading, empty, success, and failure states deserve the same design attention as the happy path. A compact skeleton and a clear error message made the application feel more reliable than a collection of animations would have.', 'I also kept a small API client instead of scattering request details across components. That made authentication headers, refresh behavior, and response parsing consistent.'] },
    ], 'For a new feature, write the user action, API endpoint, model change, and visible states in four lines before coding. Then implement the smallest complete version. This habit made scope easier to control and reviews much easier to conduct.', 'A first full-stack application teaches you that architecture is mostly communication. Clear boundaries, honest data, and visible states let each layer do its job without hiding problems from the next one.'),
  },
  {
    title: 'Machine Learning Explained Without the Math Overload', excerpt: 'A simple introduction to machine learning concepts using everyday examples.', category: 'AI & Machine Learning', author: 'Ananya Rao', tags: ['Machine Learning', 'Beginner', 'AI'], image: imageUrls.ai, views: 2630, likes: 201, comments: ['The spam-filter example made overfitting click for me.', 'Helpful explanation of labels versus features.'],
    content: articleContent('Machine learning can sound more intimidating than it needs to be. At a practical level, a model is a way to turn examples into a repeatable prediction or decision. The interesting work is deciding what examples to use, what success means, and where the model should not be trusted.', [
      { heading: 'Examples become training data', paragraphs: ['Imagine a spam filter. Each message has features such as words, sender information, and links, plus a label: spam or not spam. A training process looks for patterns that connect those features to the labels.', 'The dataset is a description of the world, not the world itself. If it contains mostly one kind of message, the model can perform well in testing while failing for people whose messages look different.'], bullets: ['Features describe observations.', 'Labels describe the outcome you want to predict.', 'The split between training and evaluation protects against self-deception.'] },
      { heading: 'Generalization is the real goal', paragraphs: ['A model that memorizes its examples has not learned a useful rule. This is overfitting: excellent performance on familiar data and poor performance on new data. Simpler features, more representative examples, and regular evaluation can help.', 'Accuracy is not always enough. In a medical or security setting, the cost of a false negative may be much higher than the cost of a false positive. Choose metrics that reflect the decision being made.'] },
      { heading: 'The human workflow matters', paragraphs: ['Most machine-learning work is not a single training command. It includes collecting data, cleaning it, checking for leakage, choosing a baseline, evaluating errors, and monitoring behavior after deployment.', 'A useful first project should make these steps visible. A small classifier with a confusion matrix can teach more than a large model whose predictions you cannot explain.'] },
    ], 'Take a folder of short messages, label them yourself, and build a baseline that predicts the most common label. Then add a simple text model and inspect the mistakes. Comparing the baseline with the model teaches more than chasing a score without context.', 'Machine learning is applied reasoning under uncertainty. Learn the vocabulary, build small experiments, inspect errors, and keep asking whether the data and metric match the human problem.'),
  },
  {
    title: 'Git and GitHub Commands Every Developer Should Know', excerpt: 'The essential Git commands you will use again and again while working on software projects.', category: 'Programming', author: 'Dev Kumar', tags: ['Git', 'GitHub', 'Developer'], image: imageUrls.git, views: 3110, likes: 246, comments: ['The recovery commands deserve their own bookmark.', 'Finally a Git guide that explains why, not just what.'],
    content: articleContent('Git becomes much less stressful when commands are grouped by the job they perform. You do not need to memorize every flag. You need a small set of reliable moves for recording work, comparing changes, collaborating, and recovering when a mistake happens.', [
      { heading: 'Record work in small steps', paragraphs: ['Use `git status` constantly. It tells you what Git sees before you make a decision. Add only the files that belong to a change, inspect the staged diff, and write a commit message that describes the result.', 'Small commits are easier to review and easier to undo. They also make it possible to separate a bug fix from a formatting change instead of asking a teammate to untangle both.'], bullets: ['git status', 'git diff --staged', 'git add path/to/file', 'git commit -m "Explain the change"'] },
      { heading: 'Collaborate with intention', paragraphs: ['Fetch remote changes before starting work and inspect the branch you are on. A pull request should explain the user-visible behavior, the important implementation choice, and how it was tested.', 'Resolve conflicts by understanding both sides. Opening the conflict markers and choosing a version mechanically is faster only until the bug reaches production.'] },
      { heading: 'Recover without panic', paragraphs: ['The reflog records where your local references have been, which makes it a valuable recovery tool after a reset or accidental branch move. `git restore` can discard working-tree changes, while `git revert` creates a new commit that undoes a published change.', 'Before any destructive command, run status and make a temporary branch if the work matters. A thirty-second pause is cheaper than reconstructing a day of edits.'] },
    ], 'Practice on a throwaway repository. Create a branch, make two commits, introduce a conflict, resolve it, and recover an earlier state. The goal is not theatrical command-line fluency; it is calm, observable control over your work.', 'Git is a record of decisions, not a place where good developers never make mistakes. Learn how to inspect state and recover, and collaboration becomes much more forgiving.', `git status\ngit diff --staged\ngit commit -m "Add searchable article feed"`),
  },
  {
    title: 'How to Build a Portfolio That Gets Noticed', excerpt: 'Your portfolio is more than a collection of projects. Learn how to present your skills effectively.', category: 'Career', author: 'Kavya Reddy', tags: ['Portfolio', 'Career', 'Students', 'Jobs'], image: imageUrls.career, views: 2870, likes: 229, comments: ['The project write-up checklist is immediately useful.', 'I replaced three screenshots with one clear demo and it reads better.'],
    content: articleContent('A portfolio is not a storage cupboard for every assignment you have completed. It is a guided tour of how you think, what you can build, and what you learned when the first version did not work. A reviewer should understand your contribution within a few minutes.', [
      { heading: 'Choose fewer, stronger projects', paragraphs: ['Three finished projects with honest explanations are more persuasive than fifteen repositories with identical starter screens. Choose work that shows different strengths: a thoughtful interface, a useful API, a data or automation project, or a contribution to an existing codebase.', 'For each project, explain the problem before the technology. Employers are interested in whether you can make decisions, not whether you can recite a framework list.'], bullets: ['What problem did you choose?', 'What did you personally build?', 'What tradeoff or failure changed the result?'] },
      { heading: 'Write the case study', paragraphs: ['A good project page has a short summary, a working link, a screenshot or short recording, and a technical section for readers who want detail. Include the hardest bug and how you found it. That detail makes the work credible.', 'Use a README that a stranger can follow. State prerequisites, setup steps, and known limitations. Clear documentation is part of the project, not an administrative afterthought.'] },
      { heading: 'Make it easy to contact you', paragraphs: ['Put your strongest project first and make navigation predictable on a phone. Check every link, compress large images, and remove unfinished pages from the primary path.', 'Ask a friend who is not a developer to use the portfolio. Their confusion about what you do or where to click is valuable usability feedback.'] },
    ], 'Before applying, tailor the first paragraph and the project order to the role. A frontend role may lead with interaction and accessibility; a backend role may lead with data modeling, reliability, and observability. The work can stay the same while the story becomes more relevant.', 'A portfolio gets noticed when it respects the reader’s time. Show evidence, explain decisions, and make your growth visible. The goal is not to look finished; it is to look ready to contribute.'),
  },
  {
    title: 'Cybersecurity Basics Every Computer Science Student Should Learn', excerpt: 'Learn the fundamental security concepts every aspiring software developer should understand.', category: 'Cybersecurity', author: 'Dev Kumar', tags: ['Cybersecurity', 'Networking', 'Security'], image: imageUrls.security, views: 2450, likes: 193, comments: ['The threat-modeling questions are a great starting point.', 'Please write a follow-up on session security.'],
    content: articleContent('Security is not a specialty reserved for a security team. Every developer makes choices about identity, data, dependencies, and failure behavior. Learning a few core concepts early helps you notice risks before they become expensive features.', [
      { heading: 'Think in threats and boundaries', paragraphs: ['Start by drawing what you are protecting, who can reach it, and what could go wrong. A threat model for a student project can be one page: assets, actors, entry points, and mitigations.', 'Trust boundaries matter because data changes meaning as it moves. A browser request is not trustworthy merely because your own interface created it. Validate authorization on the server where the protected resource lives.'], bullets: ['Who is allowed to perform this action?', 'What happens if input is malformed or unexpected?', 'What information would an attacker gain from an error?'] },
      { heading: 'Understand common web failures', paragraphs: ['Injection, broken access control, cross-site scripting, insecure secrets, and weak session handling appear in many forms. Frameworks reduce risk, but they do not know whether a user is allowed to edit a particular record.', 'Use parameterized queries or ODM methods, sanitize rich content, keep credentials out of source control, and make cookies or tokens expire. Security is a collection of ordinary habits applied consistently.'] },
      { heading: 'Practice safely', paragraphs: ['Use deliberately vulnerable labs and local test data. Learn to read request logs, inspect headers, and reproduce a bug with the smallest possible input. Never test a system you do not own or have permission to assess.', 'When you find a weakness, write a clear report: impact, reproduction steps, affected boundary, and a fix that preserves the intended behavior.'] },
    ], 'For a simple blog, list every state-changing endpoint and write down its authorization rule. Then test the endpoint directly without the UI. This exercise often finds missing ownership checks faster than a visual review.', 'Security begins with curiosity about boundaries. Ask what the server trusts, what a user can influence, and how the system fails. Those questions belong in everyday development.', `if (!user || blog.author.toString() !== user._id.toString()) {\n  return res.status(403).json({ message: 'Not authorized' });\n}`),
  },
  {
    title: 'MongoDB vs MySQL: Which Database Should You Choose?', excerpt: 'A practical comparison of MongoDB and MySQL with examples and real-world use cases.', category: 'Data Science', author: 'Arjun Mehta', tags: ['MongoDB', 'MySQL', 'Database'], image: imageUrls.database, views: 2140, likes: 172, comments: ['The workload-first framing is much better than a feature checklist.', 'The transaction section answered my project question.'],
    content: articleContent('Choosing a database is less about declaring a universal winner and more about understanding the shape of the problem. MongoDB stores document-shaped data and offers flexible schemas. MySQL stores relational data with strong table structure, joins, and a mature SQL ecosystem.', [
      { heading: 'Begin with the questions', paragraphs: ['List the reads and writes your application must perform. A content platform may load an article with its author and comments, while an accounting system may need exact relationships and reporting across many records.', 'The access pattern should influence the model. In MongoDB, related data may be embedded when it is read together and bounded. In MySQL, normalized tables and joins can make shared relationships explicit.'], bullets: ['How large can a record become?', 'How often do related records change?', 'Which operations must be atomic?'] },
      { heading: 'Flexibility has a cost', paragraphs: ['A flexible document model makes early iteration pleasant, but validation still belongs somewhere. Use schema validation, application checks, indexes, and migrations when a field becomes important.', 'MySQL gives structure up front, which can feel slower during exploration but protects consistency across teams. Neither approach removes the need to understand data ownership and lifecycle.'] },
      { heading: 'Compare operational needs', paragraphs: ['Consider backups, hosting, observability, team experience, and the queries you will need six months from now. A database that is easy to deploy and explain is often better than one chosen from a benchmark table.', 'Start with a representative dataset and measure a real query. A small experiment with indexes and realistic documents teaches more than arguing from a toy example.'] },
    ], 'Model the same small blog in both systems. Write the feed query, article query, author page, and comment query. Notice where each model feels natural and where it forces a compromise. Record those tradeoffs before making the choice.', 'The best database is the one whose guarantees and query model fit the product. Choose deliberately, validate the important rules, and keep the migration path visible as the application grows.'),
  },
  {
    title: "The Beginner's Roadmap to Becoming a Full-Stack Developer", excerpt: 'A step-by-step roadmap covering HTML, CSS, JavaScript, frontend, backend, databases and deployment.', category: 'Education', author: 'Kavya Reddy', tags: ['Full Stack', 'Roadmap', 'Career'], image: imageUrls.student, views: 3340, likes: 281, comments: ['A roadmap that leaves room for projects instead of endless courses.', 'The deployment milestone is often forgotten.'],
    content: articleContent('Full-stack development is a wide field, so a roadmap should reduce confusion rather than promise a perfect order. You do not need to master every tool before building. You need a sequence that lets each new idea solve a problem you have already encountered.', [
      { heading: 'Learn the browser first', paragraphs: ['Begin with semantic HTML, CSS layout, and JavaScript in the browser. Build a responsive page, handle a form, fetch data, and show loading and error states. These fundamentals remain useful regardless of which framework appears next.', 'Practice accessibility while projects are small. Labels, headings, keyboard focus, and readable contrast are easier to learn as habits than to retrofit later.'], bullets: ['HTML and semantic structure', 'CSS layout and responsive behavior', 'JavaScript modules, promises, and browser APIs'] },
      { heading: 'Add a frontend system', paragraphs: ['Choose React or another component model after you understand the browser. Learn state, component boundaries, routing, and forms by building a project that has more than one screen.', 'Do not confuse a component library with product design. Reuse primitives, but keep responsibility for the user flow, empty states, and error messages.'] },
      { heading: 'Connect a backend and database', paragraphs: ['Learn HTTP, REST conventions, authentication, validation, and persistence. A small Node API with a database can teach ownership checks, indexes, and the difference between client convenience and server authority.', 'Deploy a real project before you feel ready. Logs, environment variables, build failures, and a slow request are teachers that a local tutorial cannot imitate.'] },
    ], 'Choose one project that can grow through the roadmap: start with a static reading list, add client state, add an API, persist users and entries, then deploy it. Keep each milestone usable so you always have something to show and test.', 'A full-stack developer is not someone who memorized a giant toolchain. It is someone who can move a feature through the browser, server, and data layer while keeping the experience understandable.', `fetch('/api/articles')\n  .then((response) => response.json())\n  .then(renderArticles);`),
  },
  {
    title: 'What I Learned From Building My First Hackathon Project', excerpt: 'Lessons about teamwork, debugging, time management and building under pressure.', category: 'Education', author: 'Rahul Sharma', tags: ['Hackathon', 'Projects', 'Students'], image: imageUrls.student, views: 1890, likes: 144, comments: ['The scope rule saved our team on the final night.', 'Shipping a simple demo is a real skill.'],
    content: articleContent('Our first hackathon idea was ambitious enough to require three products, two integrations, and a miracle. We did not build the original idea. We built a small, working demonstration that explained the problem and showed one useful moment. That change was the reason we finished.', [
      { heading: 'Agree on the smallest story', paragraphs: ['A team needs a shared sentence: who has a problem, what do they do today, and what will your demo improve? Every feature should make that sentence easier to believe.', 'We used a short planning session to separate must-have, useful, and exciting ideas. The exciting ideas went into a parking lot instead of silently consuming the weekend.'], bullets: ['One user', 'One painful workflow', 'One visible result'] },
      { heading: 'Make collaboration visible', paragraphs: ['A shared board and short check-ins prevented duplicate work. We wrote down API contracts before implementing both sides, and we used mock data while the backend was still changing.', 'The most valuable teammate was not the person who wrote the most code. It was the person who noticed an assumption, asked a clear question, and unblocked someone else.'] },
      { heading: 'Debug the demo path', paragraphs: ['On the final morning, we stopped adding features and tested the presentation path from a clean account. That found missing environment variables, a slow request, and a button that worked only after a refresh.', 'A hackathon rewards a coherent story. A modest feature that works reliably is better than a sophisticated feature that cannot be demonstrated under pressure.'] },
    ], 'Before the event, prepare a one-page project brief and a tiny seed dataset. During the event, commit often and record a short video whenever a milestone works. Those artifacts reduce stress when the final demo has to be assembled quickly.', 'Hackathons teach technical skills, but they also teach judgment. Scope, communication, and a reliable demo often matter more than the number of technologies listed on the slide.',),
  },
  {
    title: 'Dark Mode, APIs and Authentication: Building a Modern Web App', excerpt: 'Explore the key features that make a modern web application feel polished and production-ready.', category: 'Web Development', author: 'Ananya Rao', tags: ['APIs', 'Authentication', 'UI', 'Web Development'], image: imageUrls.web, views: 2760, likes: 215, comments: ['The section on loading states is exactly what most demos miss.', 'Good reminder that auth is a system, not a login form.'],
    content: articleContent('A modern web application feels polished because many small systems agree: the interface has a visual language, requests have predictable states, and identity is handled consistently. Dark mode alone does not create quality, but thoughtful details make the whole product easier to trust.', [
      { heading: 'Design tokens before pages', paragraphs: ['Choose a small set of colors, spacing values, radii, and typography rules. Use them through components so a change to the visual system does not require editing every page.', 'Dark mode should preserve hierarchy, not simply invert every color. Test muted text, borders, focus rings, images, and code blocks separately. Contrast is a functional requirement.'], bullets: ['Define surface, text, muted, border, and primary tokens.', 'Keep focus states visible in both themes.', 'Check long titles and empty states on small screens.'] },
      { heading: 'Treat APIs as contracts', paragraphs: ['An API response should make success and failure understandable. Return consistent shapes, validate input at the boundary, and make the client show loading, empty, error, and retry states.', 'Keep request details in one API module. Centralized authorization headers and refresh behavior prevent subtle differences between pages.'] },
      { heading: 'Authentication is more than login', paragraphs: ['A secure flow includes password hashing, token expiry, refresh behavior, protected routes, and ownership checks on every mutation. The frontend can hide a button for convenience, but the backend must make the decision.', 'Test a protected endpoint directly with no token, an expired token, and another user’s resource ID. These cases define the real boundary of the application.'] },
    ], 'Pick one feature such as bookmarks and trace it through the design token, button state, API request, database change, optimistic feedback, and failure recovery. Repeating this exercise creates consistency faster than building isolated screens.', 'A modern web app is a collection of agreements. When visual tokens, API contracts, authentication rules, and responsive states align, the application feels deliberate instead of merely assembled.', `const response = await api.post('/bookmarks', { blogId });\nif (!response.data.success) throw new Error(response.data.message);`),
  },
];

async function getOrCreateAuthor(author: typeof authors[number]): Promise<InstanceType<typeof User>> {
  const existing = await User.findOne({ email: author.email }).select('+password');
  if (existing) {
    existing.name = author.name;
    existing.profileImage = author.profileImage;
    existing.bio = author.bio;
    await existing.save();
    return existing;
  }
  return User.create({ ...author, password, role: 'user' });
}

async function seedDemo(): Promise<void> {
  await connectDB();
  const authorMap = new Map<string, InstanceType<typeof User>>();
  for (const author of authors) authorMap.set(author.name, await getOrCreateAuthor(author));

  const categoryMap = new Map<string, InstanceType<typeof Category>>();
  for (const article of articles) {
    const category = await Category.findOne({ name: article.category });
    if (!category) throw new Error(`Missing category: ${article.category}`);
    categoryMap.set(article.category, category);
  }

  const authorIds = [...authorMap.values()].map((author) => author._id);
  let created = 0;
  let updated = 0;

  for (let index = 0; index < articles.length; index += 1) {
    const article = articles[index];
    const author = authorMap.get(article.author)!;
    const category = categoryMap.get(article.category)!;
    const publishedAt = new Date(Date.now() - (index + 1) * 86400000 * 3);
    const likes = authorIds.slice(0, Math.min(article.likes % authorIds.length + 2, authorIds.length));
    let blog = await Blog.findOne({ title: article.title });

    if (!blog) {
      blog = new Blog({ title: article.title, content: article.content, excerpt: article.excerpt, coverImage: article.image, category: category._id, tags: article.tags, author: author._id, views: article.views, likes, isPublished: true, publishedAt });
      await blog.save();
      created += 1;
    } else {
      blog.content = article.content;
      blog.excerpt = article.excerpt;
      blog.coverImage = article.image;
      blog.category = category._id;
      blog.tags = article.tags;
      blog.author = author._id;
      blog.views = article.views;
      blog.likes = likes;
      blog.isPublished = true;
      blog.publishedAt = publishedAt;
      await blog.save();
      updated += 1;
    }

    for (let commentIndex = 0; commentIndex < article.comments.length; commentIndex += 1) {
      const commentText = article.comments[commentIndex];
      const commentAuthor = [...authorMap.values()][(index + commentIndex + 1) % authorMap.size];
      await Comment.findOneAndUpdate(
        { blog: blog._id, content: commentText },
        { $setOnInsert: { blog: blog._id, author: commentAuthor._id, content: commentText, likes: authorIds.slice(0, (index + commentIndex) % 3) } },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }
  }

  console.log(`Demo seed complete: ${created} articles created, ${updated} articles updated.`);
  console.log(`Demo author password: ${password}`);
}

seedDemo()
  .catch((error) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
