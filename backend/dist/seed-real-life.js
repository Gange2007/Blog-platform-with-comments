"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = require("./config/database");
const User_model_1 = require("./models/User.model");
const Category_model_1 = require("./models/Category.model");
const Blog_model_1 = require("./models/Blog.model");
const Comment_model_1 = require("./models/Comment.model");
const demoPassword = 'DemoPass123!';
const avatar = (id) => `https://images.unsplash.com/${id}?w=160&h=160&fit=crop`;
const cover = (id) => `https://images.unsplash.com/${id}?w=1400&h=800&fit=crop`;
const authors = [
    { name: 'Ananya Rao', email: 'ananya.real@blogsphere.demo', profileImage: avatar('photo-1494790108377-be9c29b29330'), bio: 'Computer science student writing about college life, attention, and the small experiments that make ordinary weeks better.' },
    { name: 'Rahul Mehta', email: 'rahul.mehta@blogsphere.demo', profileImage: avatar('photo-1500648767791-00dcc994a43e'), bio: 'Junior developer collecting stories from broken deployments, first jobs, and the strange parts of learning to code.' },
    { name: 'Priya Nair', email: 'priya.real@blogsphere.demo', profileImage: avatar('photo-1531123897727-8f129e1688ce'), bio: 'Engineering student, bus commuter, and occasional budget cook trying to notice the good parts of busy days.' },
    { name: 'Arjun Kumar', email: 'arjun.real@blogsphere.demo', profileImage: avatar('photo-1507003211169-0a1dd7228f2d'), bio: 'Software developer who still overestimates how long a “small” project will take.' },
    { name: 'Kavya Sharma', email: 'kavya.real@blogsphere.demo', profileImage: avatar('photo-1544005313-94ddf0286df2'), bio: 'College student writing honestly about confidence, comparison, money, and figuring out what she actually likes.' },
];
const images = {
    lifestyle: cover('photo-1495474472287-4d71bcdd2085'),
    college: cover('photo-1523240795612-9a054b0db644'),
    coding: cover('photo-1516321318423-f06f85e504b3'),
    hackathon: cover('photo-1517245386807-bb43f82c33c4'),
    growth: cover('photo-1499209974431-9dddcece7f88'),
    career: cover('photo-1521737711867-e3b97375f902'),
    money: cover('photo-1554224155-8d04cb21cd6c'),
    travel: cover('photo-1544620347-c4fd4a3d5957'),
    interview: cover('photo-1551836022-d5d88e9218df'),
    routine: cover('photo-1497366754035-f200968a6e72'),
    planning: cover('photo-1506784983877-45594efa4cbe'),
    project: cover('photo-1518770660439-4636190af475'),
};
function storyContent(intro, sections, ending) {
    return `<p>${intro}</p>${sections.map(([heading, first, second]) => `<h2>${heading}</h2><p>${first}</p><p>${second}</p>`).join('')}<h2>The small part I did not expect</h2><p>There was no movie-style transformation at the end of this experiment. I still had unfinished work, bad moods, and mornings when I reached for the easiest option. What changed was quieter: I could notice the moment I was making a choice instead of pretending the choice had made itself.</p><p>That made the useful lesson less impressive but more believable. A routine has to survive ordinary days, not just the first burst of enthusiasm. I wrote down what worked, kept the parts that felt natural, and stopped treating the parts that failed as evidence that I had failed.</p><p>I also noticed that the story sounded different when I told it to a friend. The details that felt boring while they were happening were the details I remembered later: the missed bus, the cold tea, the late-night error, or the conversation that changed my plan. Ordinary evidence is still evidence.</p><h2>What I am keeping</h2><p>${ending}</p>`;
}
const articles = [
    {
        title: "I Stopped Using Instagram Reels for 7 Days — Here's What Happened", category: 'Lifestyle', author: 'Ananya Rao', tags: ['Productivity', 'Social Media', 'Student Life'], image: images.lifestyle, views: 4280, likes: 318, comments: ['Day two was the hardest for me too.', 'I replaced reels with a podcast during lunch and it helped.'],
        content: storyContent('I did not delete Instagram because I had suddenly become a person who wakes up at five and journals. I deleted Reels because I was losing twenty minutes before class, another twenty before bed, and sometimes an entire study break to videos I could not remember five minutes later.', [
            ['The first two days felt strangely empty', 'The first day I opened the app three times out of habit. My thumb went to the same place and found nothing. I kept unlocking my phone to check something, then remembered that “something” was usually a short video with a dancing dog or a stranger explaining a recipe I would never make.', 'Day two was worse because I was bored. I had not realized how often I used Reels to avoid the three-minute gap between activities. Waiting for the kettle, standing in a queue, and walking back from the library all suddenly felt longer.'],
            ['I had to decide what to do with five minutes', 'I started carrying a paperback in my bag and saved a few long articles offline. At lunch, I spoke to friends instead of showing them clips. On the bus, I listened to one album from beginning to end, which made me feel unexpectedly old and calm.', 'Studying did not become magical. I still checked messages and stared at difficult chapters. The difference was that a break had an ending. Reading two pages or making tea did not quietly turn into an hour.'],
            ['The concentration change was small but real', 'By the fourth day I could read for longer before reaching for my phone. The first twenty minutes of a problem set felt less slippery. I also noticed that I was remembering what I had read, instead of remembering only that I had been “busy”.', 'Sleep changed first. I was not watching videos in bed, so I fell asleep a little earlier and woke up less irritated. My morning was not productive in the internet-poster sense, but it was less rushed.'],
            ['Would I continue?', 'I have not sworn off short videos forever. That would be dramatic and probably false. I have kept the app off my phone and use it only on a browser when I genuinely want to look something up.', 'The experiment gave my attention a little friction. That was enough. When access became a deliberate action instead of a reflex, I studied more, slept better, and stopped feeling that every quiet moment needed filling.'],
        ], 'I am keeping the rule that entertainment should be something I choose, not something that starts while I am trying to avoid a feeling. I also keep one phone-free hour before bed. It is not exciting, but neither is being tired every morning.'),
    },
    {
        title: 'What Nobody Tells You About Your First Year of Engineering', category: 'Student Life', author: 'Priya Nair', tags: ['College', 'Engineering', 'Students'], image: images.college, views: 3670, likes: 274, comments: ['The attendance panic is painfully accurate.', 'I wish someone told me finding your people takes time.'],
        content: storyContent('Before college, I thought my first year of engineering would have a clear shape: attend lectures, make brilliant friends, understand every subject, and become the kind of person who uses a laptop in a café. Instead, I spent the first month getting lost between buildings and pretending I knew where the lab was.', [
            ['Everyone looks more settled than they are', 'The first friends I made were people sitting near me during orientation. We exchanged names, compared timetables, and then spent a week sending “Which room?” messages. Some friendships lasted. Others quietly ended after we discovered that sitting together was the only thing we had in common.', 'A lot of people seemed confident because they spoke loudly. I later learned that several of them were just better at hiding that they were confused. Feeling lost was not a special sign that I had chosen the wrong course. It was a common first-year condition.'],
            ['Attendance, assignments, and the calendar', 'Attendance pressure was real. One missed lecture became three missed lectures because the notes were difficult to find and the assignment deadline did not move. I learned to keep a simple calendar after missing a submission because I had confused the due date with the date I planned to start.', 'Assignments also taught me that time is not the same as availability. A task that takes two hours on paper can take a whole evening when the software will not install and the group chat is debating the title page.'],
            ['The comparison trap', 'I compared my marks with classmates who had been coding since school. They compared themselves with somebody else. Social media made it worse because I saw everyone’s certificates and nobody’s unfinished lab record.', 'The useful comparison was with my own first attempt. When my explanations became clearer and I could solve one more problem without asking for the answer, that counted. It was not impressive enough for a post, but it was evidence.'],
            ['Finding an interest takes experiments', 'I tried a robotics club, a design workshop, and a programming contest. I enjoyed parts of each and disliked parts too. That was more useful than waiting for a single moment where a subject announced itself as my passion.', 'By the end of the year I had a rough idea that I liked building interfaces and explaining things. It was not a career plan. It was simply enough direction for the next semester.'],
        ], 'New students need a calendar, two reliable friends, and permission to be average at the beginning. Attend what matters, ask where to get help, and try small things until one of them makes you curious enough to return.'),
    },
    {
        title: 'I Built My First Website and It Broke Everything', category: 'Technology', author: 'Rahul Mehta', tags: ['Coding', 'Beginner', 'Web Development'], image: images.coding, views: 2950, likes: 231, comments: ['The missing semicolon was definitely not the real problem.', 'Deploying for the first time is a character-building exercise.'],
        content: storyContent('My first website was going to be a simple page for sharing college notes. I had watched enough tutorials to feel dangerous and had chosen a color palette before I understood where the data would live. For the first two hours, it looked excellent. Then I clicked the submit button.', [
            ['CSS stopped listening', 'The button moved three pixels to the left, the card became wider than the screen, and my carefully chosen font disappeared. I changed six unrelated styles because I assumed the browser was being difficult. It was not. I had forgotten to close a div.', 'After fixing that, I discovered that the mobile layout had been designed entirely from my desktop monitor. On my phone the title wrapped into four lines and the button hid behind the footer. I started learning to resize the browser before declaring a page finished.'],
            ['The API had opinions', 'My form sent a request to `/notes` while the server was listening at `/api/notes`. The error message said 404, which felt personally insulting until I realized it was the most honest message in the project.', 'Then the database connection failed because I had written `localhost` in one environment and used a different port in another. I spent an hour changing frontend code before reading the backend terminal. The terminal had been telling me the answer the whole time.'],
            ['Git remembered everything', 'I committed a folder full of generated files, pushed a secret by accident, and created a branch called final-final-really-final. At midnight I tried to fix the history and made the repository more confusing.', 'A senior friend helped me rotate the credential and taught me to read `git status` before doing anything dramatic. I now keep a small checklist for `.env` files and do not trust a commit message that says “stuff”.'],
            ['The deploy button was not magic', 'The app worked on my laptop and failed online because the build environment did not know about one variable. The database also rejected connections from the hosting service. My final demo happened from a local machine with a screen recording as backup.', 'It was embarrassing, but the website did eventually work. More importantly, I stopped thinking of bugs as proof that I was not a programmer. Bugs were the project finally telling me what I had not understood yet.'],
        ], 'I still build a tiny version first. I test one complete path, keep secrets out of the repository, and deploy before the project feels finished. It saves me from discovering on presentation day that production has a completely different personality.'),
    },
    {
        title: 'My First Hackathon: 36 Hours, Too Much Coffee and One Working Feature', category: 'Student Life', author: 'Rahul Mehta', tags: ['Hackathon', 'Coding', 'College', 'Projects'], image: images.hackathon, views: 2540, likes: 196, comments: ['One working feature is a better headline than a dead grand idea.', 'The coffee-to-debugging ratio was familiar.'],
        content: storyContent('We entered the hackathon with four people, six ideas, and the confidence of a team that had never tried to connect four unfinished things before. Thirty-six hours later, we had one feature that worked, a presentation held together by screenshots, and a much more realistic understanding of what “building fast” means.', [
            ['The idea took longer than expected', 'We argued about whether to build a campus marketplace, a lost-and-found app, or an attendance predictor. The argument was not really about features. Everyone wanted the project to prove something about them.', 'Eventually we chose a simple tool for students to exchange unused lab equipment. The first version had one user, one listing, and one message. It sounded small until we started building it.'],
            ['The team became four different clocks', 'One person wanted to polish the landing page, another wanted authentication, and I wanted to change the database. We were all busy and nobody was moving the same project forward.', 'A short whiteboard session saved us. We wrote the demo story in five steps and assigned one owner to each step. The designer stopped waiting for final data by using mock content, while the backend could work without blocking the presentation.'],
            ['Debugging at 3 a.m.', 'At three in the morning, the listing form saved successfully but the list stayed empty. We blamed the API, then the database, then the person who had renamed a variable. The actual problem was a filter looking for `published: true` while our demo records had no such field.', 'We fixed it and celebrated too loudly for a bug that had taken ten minutes. Those small celebrations helped. Nobody can stay calm for thirty-six hours without occasionally acknowledging that something works.'],
            ['The final presentation', 'Our feature worked on the laptop we used to build it. We had a backup video and screenshots because we had learned enough by then to be suspicious. During the presentation, the network slowed down, but the story still made sense.', 'We did not win. We also did not feel like we had failed. We had learned how to choose, disagree, cut scope, and explain a project honestly. That was more useful than a certificate with our names on it.'],
        ], 'Next time I would decide the demo path before writing the first line of code. I would also sleep for four hours instead of treating sleep as an optional dependency. The best hackathon lesson was that teamwork is not everyone doing everything; it is everyone protecting the same small outcome.'),
    },
    {
        title: 'I Thought Everyone in My Class Was Better Than Me', category: 'Personal Growth', author: 'Kavya Sharma', tags: ['Students', 'Confidence', 'College', 'Motivation'], image: images.growth, views: 3850, likes: 302, comments: ['This is exactly how the first semester felt.', 'Small improvements are easier to believe than big motivational speeches.'],
        content: storyContent('For most of my second semester, I believed I was the least capable person in my class. The evidence seemed obvious: other students answered quickly, built projects I did not understand, and spoke confidently in group discussions. My evidence was mostly the five minutes after seeing their work online.', [
            ['The comparison never showed the whole day', 'I saw a classmate post a clean portfolio and imagined that she had always known how to build it. I did not see the abandoned versions, the questions she asked, or the weekend she spent fixing one layout issue.', 'In class, I compared my private confusion with other people’s public answers. When someone spoke first, I assumed they understood everything. Sometimes they had simply guessed with a louder voice.'],
            ['Imposter syndrome had a timetable', 'It appeared before tests, interviews, and group work. I prepared by opening too many tabs, then felt worse because I could not finish them. The pressure made ordinary mistakes feel like a verdict on my intelligence.', 'A tutor suggested that I write down the exact thing I did not know. “I am bad at coding” became “I cannot explain how this function receives data.” The second sentence was uncomfortable but solvable.'],
            ['Small improvements were boring', 'I spent three weeks practicing one type of problem and stopped expecting a sudden confidence upgrade. I asked one question in a lab. I explained one concept to a friend. I finished a tiny project without copying the whole solution.', 'None of these moments felt inspiring. Together they changed what I thought I was allowed to attempt. I still compared myself with people who were ahead, but I did not use the comparison as a reason to stop.'],
            ['The internet made the class bigger', 'Social media added thousands of impressive students to the group I was already comparing with. Taking a break from that feed helped more than reading another quote about believing in myself.', 'I still have insecure weeks. The difference is that I now recognize the pattern earlier. Feeling behind may be information about what to practice, but it is not a complete description of who I am.'],
        ], 'I am keeping a private record of finished things, including small ones. It is not a gratitude list and it does not make every problem disappear. It gives me something more accurate to look at when my brain presents one bad day as the entire story.'),
    },
    {
        title: "My First Internship Experience Wasn't What I Expected", category: 'Career', author: 'Kavya Sharma', tags: ['Internship', 'Students', 'Career', 'Work'], image: images.career, views: 3460, likes: 267, comments: ['The first-week silence is so real.', 'I also learned more from asking for context than from pretending.'],
        content: storyContent('I applied for internships with the confidence of someone who had made one good college project and the rejection tolerance of someone who had never been rejected. The first few weeks produced polite emails, silent portals, and one interview where I forgot the difference between a stack and a queue while looking directly at the interviewer.', [
            ['Getting selected did not feel like winning', 'When a small product company finally called, I checked the email three times because I assumed there was a mistake. My first day was mostly forms, passwords, and trying to understand what everyone meant by “the existing flow”.', 'Nobody gave me a dramatic welcome speech. A senior shared a repository and a ticket with the words “take a look”. I spent the afternoon trying to work out where to begin without making it obvious that I had no idea.'],
            ['Unfamiliar technology is normal', 'The team used tools I had seen in job descriptions but never touched. I wanted to learn everything before contributing, which became a very efficient way to contribute nothing.', 'A senior suggested I choose one small issue and write down questions as I worked. Once I had a specific question, asking for help was easier. “How does the whole system work?” became “Why do we validate this field in both places?”'],
            ['Mistakes have a different volume at work', 'I opened a pull request that broke a small screen because I had misunderstood a shared component. The review comments were direct and kind, but I still spent the evening replaying them in my head.', 'The next morning I fixed the issue and added a test. Nobody remembered it after the merge. I remembered it because I learned that professional feedback is usually about the code, not a secret judgment of the person who wrote it.'],
            ['The internship changed my expectations', 'I expected to spend most of my time coding. Some days were debugging, documentation, meetings, reading old code, and waiting for access. That was not wasted time; it was the actual environment software lives in.', 'I finished the internship with more questions than answers. I also had a better idea of the work I enjoyed and the kind of support that helped me learn. That felt like a more useful result than pretending I was ready for everything.'],
        ], 'I would apply earlier, keep a record of projects I can discuss clearly, and ask about the team’s learning process during interviews. An internship is not only a test of whether you know enough. It is also a chance to find out how people work together.'),
    },
    {
        title: 'The ₹500 Weekend Challenge', category: 'Lifestyle', author: 'Priya Nair', tags: ['Budget', 'Students', 'Money', 'College'], image: images.money, views: 4120, likes: 335, comments: ['The emergency samosa fund is essential budgeting.', '₹500 disappears very quickly when transport is involved.'],
        content: storyContent('At the beginning of the weekend, I had ₹500, a half-used packet of rice, and the confidence of someone who had not yet checked the price of an auto ride. I was not trying to become a finance expert. I wanted to see whether I could get through two days without ordering food just because I was tired.', [
            ['Friday began with bad planning', 'I bought a bus pass top-up and a tea, then realized I had spent ₹ ninety before lunch. The exact amount looked small until I wrote it down. My first rule became clear: small purchases are still purchases.', 'I made rice and eggs at home that evening. It took longer than opening an app, but I had enough for two meals and felt strangely proud of a very ordinary pan.'],
            ['Food was the easiest place to overspend', 'The hostel canteen was cheap until I added a cold drink, a snack, and “just one” extra side. I carried bananas and biscuits when I went to the library. It was not a beautiful meal plan; it was a plan that kept me from making decisions while hungry.', 'My friends went out for a movie. I skipped it and joined them afterward at a public park. I was annoyed for about twenty minutes, then realized I had not actually wanted the movie as much as I wanted to be included.'],
            ['Unexpected expenses are not unexpected', 'A printout, a shared auto, and a phone recharge appeared on Saturday. I had saved ₹100 as an emergency amount, which stopped the weekend from becoming a negotiation with my roommate.', 'Sunday was easier because I still had a little money. I cooked noodles with vegetables, walked instead of taking transport for short distances, and avoided opening food delivery apps as if they were dangerous websites.'],
            ['What the challenge changed', 'I did not become permanently frugal. The following week I bought coffee with friends. But I started checking my balance before making plans and keeping a small amount separate for things that always happen.', 'The useful part was not suffering through a cheap weekend. It was noticing that money was leaking through unplanned convenience. Once I could see the leaks, I could choose which conveniences were actually worth paying for.'],
        ], 'I would plan the transport first, cook one large meal, and leave room for one social thing. A budget that allows no joy will probably be abandoned. The point is to make room for what matters, not to turn every weekend into a punishment.'),
    },
    {
        title: 'I Started Taking the Bus to College Every Day', category: 'Lifestyle', author: 'Priya Nair', tags: ['College', 'Travel', 'Student Life'], image: images.travel, views: 3280, likes: 248, comments: ['The same auntie judging everyone’s bus etiquette is universal.', 'I got through a whole textbook on bus rides once.'],
        content: storyContent('I started taking the bus to college because the monthly pass was cheaper than daily autos. I expected noise, traffic, and regret. I did not expect to recognize the same conductor, develop opinions about the best standing spot, or build a small routine around a journey I had previously treated as wasted time.', [
            ['The morning has its own competition', 'The early bus is not really early; it is simply less impossible. If I left ten minutes late, I watched it leave while pretending the next one would be equally convenient. The next one was never equally convenient.', 'Finding a seat became a minor strategy game. Students with bags occupied one seat and a half, office workers guarded the window, and one grandfather always folded his newspaper with perfect precision.'],
            ['Traffic makes everyone philosophical', 'On days when the bus did not move, I listened to music and watched shops open. Sometimes I revised flashcards, although reading while turning a corner was a reliable way to remember nothing.', 'I began recognizing people who never spoke to me: the school student with a blue water bottle, the woman who bought flowers at the same stop, and the man who slept through every red light. We were a temporary community with no introductions.'],
            ['The bus was not always peaceful', 'There were arguments about queues, a spilled lunchbox, and one spectacular morning when a chicken escaped from a bag. Everyone had an opinion about the chicken. Nobody knew where it was going.', 'Missing the bus taught me to leave earlier. Missing it twice taught me that no amount of optimism changes the timetable. Those lessons were more memorable than anything printed on a productivity poster.'],
            ['A different kind of study time', 'I used the ride home for light work: reviewing notes, planning assignments, or listening to a lecture. Difficult reading stayed for the library because the road had other plans.', 'The commute also gave me a boundary between college and home. By the time I reached my stop, I had mentally closed the day enough to eat dinner without immediately opening my laptop.'],
        ], 'I am keeping the bus even when I can afford a faster option. Not every minute needs to be optimized. Some minutes can be noisy, ordinary, and shared with strangers. That kind of time has become part of my day instead of an obstacle to it.'),
    },
    {
        title: 'What I Learned After Failing My First Technical Interview', category: 'Career', author: 'Arjun Kumar', tags: ['Interview', 'Jobs', 'Students', 'Career'], image: images.interview, views: 3910, likes: 286, comments: ['The silence after “any questions?” is brutal.', 'I started explaining my approach aloud after my first failure too.'],
        content: storyContent('I prepared for my first technical interview by solving problems late at night and memorizing patterns I did not fully understand. The night before, I watched one more interview video. On the call, I could remember the pattern but not how to explain what I was doing.', [
            ['The questions were reasonable', 'The interviewer asked me to work through a simple array problem. I knew the brute-force solution, but I panicked because I thought the first answer had to be optimal. I stared at the screen, changed approaches twice, and used the word “basically” far too many times.', 'A second question involved a data structure I had practiced only by reading solutions. When asked why it worked, I had no explanation. The problem was not that I had never seen it. The problem was that I had never owned it.'],
            ['The disappointment lasted longer than the interview', 'I replayed the call while eating lunch and decided I should stop applying. Rejection made the preparation feel fake, as if all the hours had proved nothing.', 'After a few days, I wrote down exactly where I got stuck. I had not failed every possible technical interview. I had failed at communicating an approach under pressure and at recognizing the limits of memorization. That was still painful, but it was specific.'],
            ['I prepared differently', 'I solved fewer problems and explained more of them aloud. I practiced starting with a simple solution, stating assumptions, and asking clarifying questions. I also timed the explanation rather than only timing the code.', 'For unfamiliar questions, I practiced saying, “I do not know that yet, but here is how I would investigate it.” It felt awkward. It also sounded more honest than trying to disguise confusion as confidence.'],
            ['The next interview was not perfect', 'I did better in the next process, but I still missed a question and needed a hint. I did not get an offer immediately. The difference was that I left knowing what happened instead of inventing a story about being incapable.', 'That changed how I applied. I treated interviews as practice with consequences, not as a final exam that defined whether I belonged in the field.'],
        ], 'I still get nervous. I now prepare a few stories about my projects, practice explaining tradeoffs, and review fundamentals instead of chasing every new puzzle. Failure did not make me confident. It made my preparation less imaginary.'),
    },
    {
        title: 'A Day in the Life of a Computer Science Student', category: 'Student Life', author: 'Ananya Rao', tags: ['College', 'Engineering', 'Routine', 'Students'], image: images.college, views: 3560, likes: 259, comments: ['The 8:30 alarm that becomes 9:12 is a classic.', 'Please explain how the assignment always starts after dinner.'],
        content: storyContent('My alarm is set for 7:00, which is an optimistic description of the time I intend to wake up. At 8:12 I usually negotiate with myself, at 8:30 I panic, and at 8:47 I leave the room holding a toothbrush and one sock that does not match the other.', [
            ['Morning is mostly logistics', 'I reach class with enough time to look awake. The first lecture is usually a mix of notes, checking the timetable, and promising myself that I will review the chapter tonight. Sometimes I do review it. The promise is more consistent than the result.', 'Between classes, friends compare assignments and discover that nobody understood the same part. This is reassuring until someone mentions an upcoming test. Then we all become temporarily interested in attendance.'],
            ['Lunch resets the day', 'Lunch is where the group chat becomes a real conversation. Someone has a club meeting, someone has a family call, and someone has found a cheap place for tea. The best plans are usually made while eating and forgotten by the time we stand up.', 'Afternoons are slower. I attend a lab, fix one error, create two more, and write down a question I will definitely remember later. I do not remember later, so I have started keeping the question in my notes app.'],
            ['The assignment begins after dinner', 'I tell myself I will code for an hour. First I check messages, then a video, then one more video because the first one was an advertisement. Eventually the guilt becomes strong enough to open the laptop.', 'Some nights the code works. Some nights I discover that the problem is a missing bracket and feel betrayed by punctuation. Friends send screenshots, we complain, and someone shares a solution that is not the solution to our version of the problem.'],
            ['Trying to sleep early', 'At 11:30 I decide tomorrow will be different. At 12:15 I am still reading about a completely unrelated topic. At 1:00 I remember the morning lecture and put the phone away with the confidence of someone who will repeat the same routine tomorrow.', 'College life is not a neat schedule. It is a set of small recoveries: attending the next class, finishing the next page, apologizing for the late reply, and trying again after a lazy day.'],
        ], 'I am keeping a short evening reset: charge the laptop, write the first task for tomorrow, and put the phone away from the bed. It does not turn me into a morning person. It only makes the next morning slightly less dramatic.'),
    },
    {
        title: 'I Deleted My To-Do List and Started Planning Differently', category: 'Productivity', author: 'Kavya Sharma', tags: ['Productivity', 'Planning', 'Students'], image: images.planning, views: 3190, likes: 244, comments: ['Three priorities feels much more possible than a list of twenty.', 'Time blocking failed for me until I left empty space.'],
        content: storyContent('My to-do list had become a museum of intentions. It contained assignments, messages, books I wanted to read, and tasks I had copied from one week to the next. Checking items off felt good, but the list did not help me decide what deserved attention today.', [
            ['The experiment was deliberately small', 'I deleted the old list and chose three important tasks for the next day. Not three categories, not three projects with twelve hidden tasks each. Three visible outcomes: submit the lab, call my aunt, and revise one topic.', 'The first morning felt suspiciously empty. I was used to scanning a long list and feeling busy before doing anything. With only three items, I had to start instead of organizing my anxiety.'],
            ['Time blocking exposed my habits', 'I placed the difficult task in the hour when I usually had the most energy and left space around it. I did not schedule every minute because unexpected college work is not a rare event; it is part of the timetable.', 'The blocks worked best as invitations. If a coding task took longer, I moved the next block instead of treating the entire plan as ruined. That flexibility kept me from abandoning the day at lunchtime.'],
            ['Multitasking was mostly switching', 'I used to keep lecture notes open beside messages and a browser tab for a completely different assignment. It felt efficient until I realized I was restarting my attention every few minutes.', 'I started putting the phone in another room for one block. The first sessions were uncomfortable. After a week, finishing a small task felt easier because I was not carrying three unfinished tasks in my head.'],
            ['What did not work', 'Some days three tasks were still too many. Some tasks were too vague, such as “study database”, and became another form of avoidance. I had to write the next physical action: revise joins, solve two examples, or ask a specific question.', 'The system did not remove procrastination. It made procrastination easier to notice because there were fewer decorations around it. That was useful, even when it was annoying.'],
        ], 'I still use a list, but it is a short landing strip rather than a second brain. Three priorities, one protected focus block, and a little empty space have helped more than designing the perfect productivity system.'),
    },
    {
        title: 'The Project That Took Three Days and Somehow Took Three Weeks', category: 'Technology', author: 'Arjun Kumar', tags: ['Projects', 'Coding', 'Students', 'Development'], image: images.project, views: 4020, likes: 311, comments: ['The feature creep section is a personal attack.', 'Our presentation also depended on one laptop and a prayer.'],
        content: storyContent('“This will take three days” was the first sentence of our college project and the least accurate one. We were building a small event registration app. On day one it had a form. By the end of week three it had roles, filters, email notifications, a dark mode debate, and several bugs that seemed to know when we were tired.', [
            ['The scope grew politely at first', 'Someone suggested adding an admin dashboard. Someone else wanted a calendar. The features sounded small when spoken separately, so we said yes to all of them. The original form became the least interesting part of our own project.', 'We did not write down what “finished” meant. That made every new idea feel necessary. When the database model changed for the third time, we were still calling the project three-day work.'],
            ['Bugs multiply in groups', 'The registration worked until two people submitted at once. The dashboard counted cancelled registrations as active. A field called `date` meant different things in two places.', 'We fixed one issue and created another by changing a shared function without checking its callers. The most productive evening was the one where we stopped adding features and wrote down the data flow on paper.'],
            ['The last-minute UI phase', 'Two days before presentation, we decided the buttons looked too plain. We changed spacing, broke mobile layout, changed it back, and discovered that the main demo screenshot had an old logo.', 'The final night involved exporting images, finding a missing environment variable, and asking whether the app really needed three shades of blue. It did not. We removed a feature rather than risk the demo.'],
            ['Presentation day', 'The deployed app loaded slowly on the classroom network. We had a local version and a short recording, so the presentation survived. The judges liked the clear story more than the extra filter we had spent six hours building.', 'Afterward, we estimated the work honestly. The original three-day feature might have taken three days. The project took three weeks because we had treated every idea as a promise.'],
        ], 'Now I define a first version, write a feature cutoff, and reserve time for deployment before the final day. “Small” describes the code you can see. Planning has to include the decisions, bugs, testing, and explanations hiding around it.'),
    },
];
async function getAuthor(author) {
    const existing = await User_model_1.User.findOne({ email: author.email }).select('+password');
    if (existing) {
        existing.name = author.name;
        existing.profileImage = author.profileImage;
        existing.bio = author.bio;
        await existing.save();
        return existing;
    }
    return User_model_1.User.create({ ...author, password: demoPassword, role: 'user' });
}
async function seedRealLife() {
    await (0, database_1.connectDB)();
    const authorMap = new Map();
    for (const author of authors)
        authorMap.set(author.name, await getAuthor(author));
    const authorIds = [...authorMap.values()].map((author) => author._id);
    let created = 0;
    let updated = 0;
    for (let index = 0; index < articles.length; index += 1) {
        const article = articles[index];
        const category = await Category_model_1.Category.findOne({ name: article.category });
        if (!category)
            throw new Error(`Missing category: ${article.category}`);
        const author = authorMap.get(article.author);
        const publishedAt = new Date(Date.now() - (index + 1) * 86400000 * 2);
        const likes = authorIds.slice(0, Math.min((article.likes % authorIds.length) + 2, authorIds.length));
        let blog = await Blog_model_1.Blog.findOne({ title: article.title });
        if (!blog) {
            blog = new Blog_model_1.Blog({ title: article.title, content: article.content, excerpt: article.content.replace(/<[^>]*>/g, '').slice(0, 220), coverImage: article.image, category: category._id, tags: article.tags, author: author._id, views: article.views, likes, isPublished: true, publishedAt });
            await blog.save();
            created += 1;
        }
        else {
            blog.content = article.content;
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
            const commentAuthor = authorIds[(index + commentIndex + 1) % authorIds.length];
            await Comment_model_1.Comment.findOneAndUpdate({ blog: blog._id, content: article.comments[commentIndex] }, { $setOnInsert: { blog: blog._id, author: commentAuthor, content: article.comments[commentIndex], likes: authorIds.slice(0, (index + commentIndex) % 3) } }, { upsert: true, setDefaultsOnInsert: true });
        }
    }
    console.log(`Real-life seed complete: ${created} articles created, ${updated} articles updated.`);
    console.log(`Demo author password: ${demoPassword}`);
}
seedRealLife()
    .catch((error) => {
    console.error('Real-life seed failed:', error);
    process.exitCode = 1;
})
    .finally(async () => {
    await mongoose_1.default.disconnect();
});
//# sourceMappingURL=seed-real-life.js.map