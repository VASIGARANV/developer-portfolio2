"use client";

import { useEffect, useRef, useState } from "react";
import { BiMessageRoundedDots } from "react-icons/bi";
import { IoMdClose, IoMdSend } from "react-icons/io";
import { educations } from "@/utils/data/educations";
import { experiences } from "@/utils/data/experience";
import { personalData } from "@/utils/data/personal-data";
import { projectsData } from "@/utils/data/projects-data";
import { skillsData } from "@/utils/data/skills";

const quickQuestions = [
  "Which company does he work for?",
  "What projects has he built?",
  "What technologies does he use?",
  "Where did he study?",
  "How can I contact him?",
];
const launcherGreeting = "Hi! I am Vasigaran's Portfolio Assistant.";

function normalizeText(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeTechnology(text) {
  const normalized = normalizeText(text);
  return normalized === "reactjs" ? "react" : normalized;
}

function uniqueValues(values) {
  return [
    ...new Map(
      values.map((value) => [normalizeTechnology(value), value])
    ).values(),
  ];
}

function formatExperience(experience) {
  return `${experience.title} at ${experience.company} ${experience.duration}`;
}

function getPortfolioAnswer(question) {
  const normalizedQuestion = normalizeText(question);
  const currentExperience = experiences.find((experience) =>
    /\bpresent\b/i.test(experience.duration)
  );
  const projectTools = projectsData.flatMap((project) => project.tools);
  const portfolioTechnologies = uniqueValues([...skillsData, ...projectTools]);
  const mentionedTechnologies = portfolioTechnologies.filter((technology) =>
    normalizedQuestion.includes(normalizeText(technology))
  );
  if (/\bsql\b/.test(normalizedQuestion) && !mentionedTechnologies.includes("SQL")) {
    mentionedTechnologies.push("SQL");
  }
  const matchingProject = projectsData.find((project) => {
    const projectName = normalizeText(project.name);
    return (
      normalizedQuestion.includes(projectName) ||
      (projectName.includes("learning management") && /\blms\b/.test(normalizedQuestion))
    );
  });
  const matchingExperience = experiences.find((experience) =>
    normalizedQuestion.includes(normalizeText(experience.company))
  );
  const asksCurrentWork =
    (/\b(current|currently|present|now)\b/.test(normalizedQuestion) &&
      /\b(company|employer|work|working|job|organization|organisation|role|position)\b/.test(
        normalizedQuestion
      )) ||
    (/\b(which|what) company does\b/.test(normalizedQuestion) &&
      /\bwork|working|employed\b/.test(normalizedQuestion));
  const asksQuestionIdeas =
    /\bwhat questions\b|\bwhat can i ask\b|\bwhat can you answer\b/.test(normalizedQuestion);
  const asksProjectQuestions = /\b(project|projects|application|applications)\b/.test(
    normalizedQuestion
  );
  const asksCapability =
    /\b(know|experienced|familiar|worked|work with|proficient|use|uses|using|used)\b|\bexperience (with|in)\b/.test(
      normalizedQuestion
    );
  const asksUnconfirmedSkill =
    /\b(do you know|does he know|are you experienced|is he experienced|are you familiar|is he familiar|have you worked with|has he worked with|experience with|experience in|proficient in)\b/.test(
      normalizedQuestion
    );

  if (asksQuestionIdeas) {
    return {
      text: 'Try questions like "Where does he work?", "What is his role?", "Where did he study?", "What technologies does he use?", "Tell me about the LMS project", or "How can I contact him?".',
    };
  }

  if (normalizedQuestion.includes("resume") || normalizedQuestion.includes("cv")) {
    return {
      text: "You can view Vasigaran's resume here:",
      links: [{ label: "View resume", href: personalData.resume }],
    };
  }

  if (/\b(ip messenger|tkinter)\b/.test(normalizedQuestion)) {
    return {
      text: "I couldn't find an IP Messenger or Python/Tkinter project in the portfolio data, so I can't describe its implementation yet.",
    };
  }

  if (/\b(certification|certifications|certificate|certificates)\b/.test(normalizedQuestion)) {
    return {
      text: "No certifications are listed in the portfolio.",
    };
  }

  if (/\b(salary|compensation|pay expectations|expected salary)\b/.test(normalizedQuestion)) {
    return {
      text: "Salary expectations aren't specified in the portfolio. You can contact Vasigaran to discuss an opportunity.",
      links: [{ label: "Email Vasigaran", href: `mailto:${personalData.email}` }],
    };
  }

  if (/\b(currently learning|learning now|studying now)\b/.test(normalizedQuestion)) {
    return {
      text: "The portfolio doesn't specify which technologies Vasigaran is currently learning.",
    };
  }

  if (/\b(challenge|challenges|difficulty|difficulties|obstacle|obstacles)\b/.test(normalizedQuestion)) {
    return {
      text: "The portfolio describes the projects but doesn't document the specific challenges faced while building them.",
    };
  }

  if (
    /\b(compare|comparison|job description|job posting|job requirements)\b/.test(
      normalizedQuestion
    )
  ) {
    return {
      text: `The portfolio lists these skills: ${skillsData.join(", ")}. This FAQ can identify listed skills, but it can't reliably analyze an arbitrary job description. Add an AI assistant to enable that kind of comparison.`,
    };
  }

  if (/\b(full name|what is his name|what is her name|name)\b/.test(normalizedQuestion)) {
    return {
      text: `The portfolio lists his name as ${personalData.name}, but it doesn't provide a longer/full name.`,
    };
  }

  if (/\b(career goals|career goal|long term goal|future goals)\b/.test(normalizedQuestion)) {
    return {
      text: "Vasigaran's specific career goals aren't listed. His portfolio says he is open to opportunities that match his skills and interests.",
    };
  }

  if (/\b(why .* hire|hire him|hire you|strength|strengths|different from|stand out)\b/.test(normalizedQuestion)) {
    return {
      text: "Vasigaran describes himself as a quick learner with a self-learning attitude and a passion for problem-solving. His portfolio highlights JavaScript, Python, and full-stack development experience.",
    };
  }

  if (
    /\b(speciali[sz](ation|e|es|ed)|expertise|specialty|specialties|focus|core skill|core skills)\b/.test(
      normalizedQuestion
    )
  ) {
    return {
      text: `Professionally, Vasigaran specializes as a ${personalData.designation.toLowerCase()}, focusing on JavaScript and Python. His B.Tech branch is not specified in the portfolio.`,
    };
  }

  if (asksCurrentWork && currentExperience) {
    return {
      text: `According to the portfolio, Vasigaran currently works as a ${currentExperience.title} at ${currentExperience.company} ${currentExperience.duration}.`,
    };
  }

  if (matchingExperience) {
    return {
      text: formatExperience(matchingExperience),
    };
  }

  if (/\b(previous|previously|prior|before)\b/.test(normalizedQuestion)) {
    const previousExperience = experiences.find(
      (experience) => experience !== currentExperience
    );
    if (previousExperience) {
      return { text: `Before his current role, Vasigaran worked as ${formatExperience(previousExperience)}.` };
    }
  }

  if (/\b(company|companies|employer|employers|organization|organisation)\b/.test(normalizedQuestion)) {
    return {
      text: experiences.map(formatExperience).join("\n"),
    };
  }

  if (
    /\b(education|degree|b tech|bachelor|college|university|school|study|studied|graduate|graduated)\b/.test(
      normalizedQuestion
    )
  ) {
    return {
      text: educations
        .map((education) => `${education.title} — ${education.institution} (${education.duration})`)
        .join("\n"),
    };
  }

  if (/\b(location|address|located|based|from|live|lives)\b/.test(normalizedQuestion)) {
    return {
      text: `The portfolio lists Vasigaran's location as ${personalData.address}.`,
    };
  }

  if (matchingProject) {
    if (/\b(interview questions|interview question)\b/.test(normalizedQuestion)) {
      return {
        text: `Interview questions about ${matchingProject.name}:\n- What was your role in the project?\n- How did you choose and use ${matchingProject.tools.slice(0, 2).join(" and ")}?\n- What would you improve in a future version?`,
      };
    }

    return {
      text: `${matchingProject.name} — ${matchingProject.role}.\n${matchingProject.description}\nTechnologies: ${matchingProject.tools.join(", ")}.`,
    };
  }

  if (/\b(network|communicate|communication|socket|protocol)\b/.test(normalizedQuestion)) {
    return {
      text: "The portfolio doesn't document the network protocol or communication design for its projects.",
    };
  }

  if (
    /\b(github|repositories|repository|source code|code repo)\b/.test(normalizedQuestion)
  ) {
    return {
      text: "You can browse Vasigaran's GitHub profile here:",
      links: [{ label: "GitHub profile", href: personalData.github }],
    };
  }

  if (/\b(live project|live projects|demo|demos|deployed|deployment)\b/.test(normalizedQuestion)) {
    const liveProjects = projectsData.filter((project) => project.demo);
    return liveProjects.length > 0
      ? {
          text: "These live project demos are listed:",
          links: liveProjects.map((project) => ({ label: project.name, href: project.demo })),
        }
      : {
          text: "The portfolio doesn't currently list live demo links for its projects. You can browse the GitHub profile for available source code:",
          links: [{ label: "GitHub profile", href: personalData.github }],
        };
  }

  if (
    /\b(recommend|suggest|strongest project|best project|explain.*recruiter)\b/.test(
      normalizedQuestion
    )
  ) {
    const recommendedProjects = mentionedTechnologies.length
      ? projectsData.filter((project) =>
          project.tools.some((tool) =>
            mentionedTechnologies.some(
              (technology) => normalizeTechnology(tool) === normalizeTechnology(technology)
            )
          )
        )
      : projectsData.filter((project) =>
          normalizeText(project.name).includes("ai solution for farmers")
        );
    const selectedProjects = recommendedProjects.length ? recommendedProjects : projectsData;
    return {
      text: `A relevant project to discuss is ${selectedProjects[0].name} (${selectedProjects[0].role}). ${selectedProjects[0].description}`,
    };
  }

  if (/\b(interview questions|interview question)\b/.test(normalizedQuestion)) {
    return {
      text: "Here are sample questions based on the portfolio projects:\n- How was the API structured in the AI Solution For Farmers project?\n- How did the Travel Web Page support multiple languages and currencies?\n- How were booking and payment handled in the Fitness Class Booking System?",
    };
  }

  if (/\b(available|full time|full-time|looking for|career opportunity|opportunities)\b/.test(normalizedQuestion)) {
    return {
      text: "Vasigaran says he is available for opportunities that match his skills and interests. The portfolio doesn't specify a full-time preference or a target job title.",
      links: [{ label: "Contact Vasigaran", href: `mailto:${personalData.email}` }],
    };
  }

  if (/\b(phone|call|telephone|number)\b/.test(normalizedQuestion)) {
    return {
      text: "You can call Vasigaran at:",
      links: [{ label: personalData.phone, href: `tel:${personalData.phone}` }],
    };
  }

  if (/\b(contact|email|reach|linkedin)\b/.test(normalizedQuestion)) {
    return {
      text: "You can contact or connect with Vasigaran here:",
      links: [
        { label: "Email", href: `mailto:${personalData.email}` },
        { label: "LinkedIn", href: personalData.linkedIn },
      ],
    };
  }

  if (
    /\b(role|position|designation|occupation|profession|developer|what does he do)\b/.test(
      normalizedQuestion
    )
  ) {
    return {
      text: `Vasigaran is a ${personalData.designation}. His current listed position is ${currentExperience?.title ?? personalData.designation}.`,
    };
  }

  if (/\bprogramming languages?\b/.test(normalizedQuestion)) {
    return {
      text: "The programming languages listed are JavaScript, TypeScript, and Python. The portfolio also lists HTML, CSS, and other technical skills.",
    };
  }

  if (mentionedTechnologies.length > 0 && asksCapability) {
    const technologiesInSkills = skillsData.filter((skill) =>
      mentionedTechnologies.some(
        (technology) => normalizeTechnology(skill) === normalizeTechnology(technology)
      )
    );
    const technologiesInProjects = projectsData.filter((project) =>
      project.tools.some((tool) =>
        mentionedTechnologies.some(
          (technology) => normalizeTechnology(tool) === normalizeTechnology(technology)
        )
      )
    );
    const supportedTechnologies = uniqueValues([
      ...technologiesInSkills,
      ...mentionedTechnologies,
    ]);
    const projectNames = technologiesInProjects.map((project) => project.name);
    const detail = projectNames.length
      ? ` The project data mentions them in: ${projectNames.join(", ")}.`
      : "";

    return {
      text: `Yes. ${supportedTechnologies.join(", ")} ${supportedTechnologies.length === 1 ? "is" : "are"} listed in Vasigaran's skills or project technologies.${detail}`,
    };
  }

  if (asksUnconfirmedSkill) {
    return {
      text: `I can't confirm that from the portfolio. The listed skills are ${skillsData.join(", ")}.`,
    };
  }

  if (mentionedTechnologies.length > 0 && asksProjectQuestions) {
    const projectsUsingTechnology = projectsData.filter((project) =>
      project.tools.some((tool) =>
        mentionedTechnologies.some(
          (technology) => normalizeTechnology(tool) === normalizeTechnology(technology)
        )
      )
    );
    if (projectsUsingTechnology.length > 0) {
      return {
        text: projectsUsingTechnology
          .map((project) => `${project.name} (${project.role})`)
          .join("\n"),
      };
    }
  }

  if (
    /\b(technical experience|summarize|summary of experience)\b/.test(normalizedQuestion)
  ) {
    return {
      text: `${personalData.name} is a ${personalData.designation} focused on JavaScript and Python. His listed experience includes ${experiences.map((experience) => `${experience.title} at ${experience.company}`).join("; ")}. His projects use technologies such as ${uniqueValues(projectTools).join(", ")}.`,
    };
  }

  if (asksProjectQuestions && /\b(technology|technologies|tech stack|tools)\b/.test(normalizedQuestion)) {
    return {
      text: `Project technologies listed in the portfolio include ${uniqueValues(projectTools).join(", ")}.`,
    };
  }

  if (/\b(skill|skills|technology|technologies|tech stack|stack|training)\b/.test(normalizedQuestion)) {
    return {
      text: `Vasigaran's listed skills include ${skillsData.join(", ")}. The portfolio does not specify which skills were taught in a particular training program.`,
    };
  }

  if (/\b(experience|career|work history|worked|job|jobs|career path)\b/.test(normalizedQuestion)) {
    return {
      text: experiences.map(formatExperience).join("\n"),
    };
  }

  if (asksProjectQuestions || /\b(built|build)\b/.test(normalizedQuestion)) {
    return {
      text: projectsData
        .map((project) => `${project.name} (${project.role})`)
        .join("\n"),
    };
  }

  if (/\b(about|who is|who are|background|introduction|tell me about)\b/.test(normalizedQuestion)) {
    return { text: personalData.description };
  }

  return {
    text: 'I don\'t have a matching answer yet. Try asking about his current company, role, education, location, skills, projects, experience, resume, strengths, or contact details. For example: "What is his role at Bharat Electronics Limited?"',
  };
}

export default function PortfolioChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typedGreeting, setTypedGreeting] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: "assistant",
      text: "Hi! I'm Vasigaran's portfolio assistant. I can help you explore my skills, projects, work experience, education, and contact details. What would you like to know?",
    },
  ]);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const nextMessageId = useRef(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedGreeting(launcherGreeting);
      return;
    }

    let characterIndex = 0;
    let isDeleting = false;
    let timer;

    function animateGreeting() {
      characterIndex += isDeleting ? -1 : 1;
      setTypedGreeting(launcherGreeting.slice(0, characterIndex));

      if (characterIndex === launcherGreeting.length) {
        isDeleting = true;
        timer = window.setTimeout(animateGreeting, 1200);
      } else if (characterIndex === 0) {
        isDeleting = false;
        timer = window.setTimeout(animateGreeting, 450);
      } else {
        timer = window.setTimeout(animateGreeting, isDeleting ? 30 : 55);
      }
    }

    timer = window.setTimeout(animateGreeting, 150);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages]);

  function sendMessage(question) {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) return;

    const answer = getPortfolioAnswer(trimmedQuestion);
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: nextMessageId.current++, role: "user", text: trimmedQuestion },
      { id: nextMessageId.current++, role: "assistant", ...answer },
    ]);
    setInput("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-[100] text-white">
      {isOpen && (
        <section
          aria-labelledby="portfolio-chat-title"
          aria-modal="false"
          className="mb-3 flex h-[min(34rem,calc(100dvh-7rem))] w-[calc(100vw-2.5rem)] max-w-96 flex-col overflow-hidden rounded-2xl border border-[#16f2b3]/30 bg-[#11182d] shadow-2xl shadow-black/50"
          role="dialog"
        >
          <header className="flex items-center justify-between border-b border-white/10 bg-[#171f38] px-4 py-3">
            <div>
              <h2 className="font-semibold text-[#16f2b3]" id="portfolio-chat-title">
                Portfolio assistant
              </h2>
              <p className="text-xs text-gray-300">Answers from Vasigaran&apos;s portfolio</p>
            </div>
            <button
              aria-label="Close chat"
              className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <IoMdClose size={20} />
            </button>
          </header>

          <div
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 space-y-3 overflow-y-auto p-4"
            role="log"
          >
            {messages.map((message) => (
              <div
                className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto bg-[#16f2b3] text-[#0d1224]"
                    : "mr-auto bg-[#202a45] text-gray-100"
                }`}
                key={message.id}
              >
                <p>{message.text}</p>
                {message.links?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {message.links.map((link) => (
                      <a
                        className="rounded-full border border-[#16f2b3]/50 px-3 py-1 text-xs text-[#16f2b3] hover:bg-[#16f2b3]/10"
                        href={link.href}
                        key={link.label}
                        rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                        target={link.href.startsWith("http") ? "_blank" : undefined}
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickQuestions.map((question) => (
                  <button
                    className="rounded-full border border-white/15 px-3 py-1.5 text-left text-xs text-gray-200 transition hover:border-[#16f2b3] hover:text-[#16f2b3]"
                    key={question}
                    onClick={() => sendMessage(question)}
                    type="button"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="flex gap-2 border-t border-white/10 p-3" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="portfolio-chat-input">
              Ask a question
            </label>
            <input
              autoComplete="off"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0d1224] px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#16f2b3]"
              id="portfolio-chat-input"
              maxLength={240}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about the portfolio..."
              ref={inputRef}
              value={input}
            />
            <button
              aria-label="Send message"
              className="rounded-xl bg-[#16f2b3] px-3 text-[#0d1224] transition hover:bg-[#6fffd4] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!input.trim()}
              type="submit"
            >
              <IoMdSend size={18} />
            </button>
          </form>
        </section>
      )}

      <div className="flex items-center justify-end gap-3">
        {!isOpen && (
          <div
            aria-hidden="true"
            className="max-w-[calc(100vw-6rem)] rounded-2xl border border-[#16f2b3]/30 bg-[#11182d] px-3 py-2 text-xs text-gray-100 shadow-lg shadow-black/30 sm:text-sm"
          >
            {typedGreeting}
            {typedGreeting.length < launcherGreeting.length && (
              <span className="ml-0.5 animate-pulse text-[#16f2b3]">|</span>
            )}
          </div>
        )}
        <button
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close portfolio assistant" : "Open portfolio assistant"}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#16f2b3] text-[#0d1224] shadow-lg shadow-black/30 transition hover:scale-105 hover:bg-[#6fffd4]"
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          {isOpen ? <IoMdClose size={25} /> : <BiMessageRoundedDots size={25} />}
        </button>
      </div>
    </div>
  );
}
