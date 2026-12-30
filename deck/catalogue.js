// Public programme descriptions. Prices and course URLs come from the root calculator.
import { COURSES } from '../calculator.js';

export const sections = [
  {
    "title": "Generative AI",
    "art": "ai",
    "summary": "Teams will learn to brief AI assistants, check their work and automate routine tasks.",
    "courses": [
      {
        "id": "training",
        "title": "Level 1 : Generative AI Training",
        "outcome": "Build a reusable assistant that drafts a report and flags claims for review.",
        "modules": [
          "Prompt design",
          "Structured responses",
          "Custom assistants and safeguards"
        ]
      },
      {
        "id": "content",
        "title": "Level 2 : Generative AI for Content Creation",
        "outcome": "Turn one brief into edited copy and visuals for two channels.",
        "modules": [
          "AI copywriting",
          "Image and video creation",
          "Editing for different channels"
        ]
      },
      {
        "id": "automation",
        "title": "Level 3 : Generative AI Workflow Automation",
        "outcome": "Connect tools in a workflow and test the agent’s output.",
        "modules": [
          "Local language models",
          "Connecting tools and data",
          "AI agents and workflow checks"
        ]
      }
    ]
  },
  {
    "title": "Data & analytics",
    "art": "data",
    "summary": "Teams will learn to explain what changed, why it matters and what to do next.",
    "courses": [
      {
        "id": "data-analytics",
        "title": "Data Analytics",
        "outcome": "Query a dataset and present the main trend in an interactive dashboard.",
        "modules": [
          "Excel data preparation",
          "SQL queries",
          "Tableau dashboards"
        ]
      },
      {
        "id": "advanced-data-analytics",
        "title": "Advanced Data Analytics",
        "outcome": "Combine data from multiple tables and explain a trend with charts.",
        "modules": [
          "Advanced Excel analysis",
          "SQL functions and queries",
          "Tableau storytelling"
        ]
      },
      {
        "id": "power-bi",
        "title": "Data Analytics Using Power BI",
        "outcome": "Build a dashboard that tracks a team’s performance against a target.",
        "modules": [
          "Data preparation",
          "DAX calculations",
          "Interactive Power BI reports"
        ]
      },
      {
        "id": "data-science",
        "title": "Data Science & AI",
        "outcome": "Train a model to classify records and evaluate its predictions.",
        "modules": [
          "Python and pandas",
          "Classification models",
          "Model evaluation and tuning"
        ]
      }
    ]
  },
  {
    "title": "Marketing & design",
    "art": "marketing",
    "summary": "Teams will learn to reach customers, improve their experience and measure results.",
    "courses": [
      {
        "id": "digital-marketing",
        "title": "Digital Marketing",
        "outcome": "Plan a campaign and choose measures for comparing channel performance.",
        "modules": [
          "Channel strategy",
          "Search and social campaigns",
          "Campaign analytics"
        ]
      },
      {
        "id": "seo-marketing",
        "title": "SEO Marketing",
        "outcome": "Prioritise website improvements and define how to track search visibility.",
        "modules": [
          "Search goals and keywords",
          "Competitor analysis",
          "SEO planning and evaluation"
        ]
      },
      {
        "id": "google-analytics",
        "title": "Mastering Google Analytics 4",
        "outcome": "Build a report comparing how visitors reach and use a website.",
        "modules": [
          "GA4 configuration",
          "Traffic source analysis",
          "Custom reports and dashboards"
        ]
      },
      {
        "id": "google-youtube-marketing",
        "title": "Google & YouTube Marketing",
        "outcome": "Draft a video ad campaign and select metrics to assess its performance.",
        "modules": [
          "Google Ads setup",
          "YouTube ad content",
          "Campaign and competitor analysis"
        ]
      },
      {
        "id": "ecommerce-gig-platforms",
        "title": "E-commerce and Gig Platforms",
        "outcome": "Compare platforms and choose one for a specific product or service.",
        "modules": [
          "Online retail formats",
          "Marketplace audiences",
          "Gig platform operations"
        ]
      },
      {
        "id": "ux-design",
        "title": "UI/UX Design",
        "outcome": "Prototype a user journey and revise it after a usability test.",
        "modules": [
          "User research and design thinking",
          "Wireframes and prototypes",
          "Usability testing"
        ]
      }
    ]
  },
  {
    "title": "Technology & sustainability",
    "art": "security",
    "summary": "Teams will learn to spot digital risks, trace transactions and measure environmental impact.",
    "courses": [
      {
        "id": "cybersecurity",
        "title": "Cybersecurity",
        "outcome": "Review a suspicious message and choose a safe response.",
        "modules": [
          "Common cyber threats",
          "Scam recognition",
          "Device and data protection"
        ]
      },
      {
        "id": "blockchain-cryptocurrency",
        "title": "Blockchain & Cryptocurrency",
        "outcome": "Trace a sample transaction and explain the role of a digital wallet.",
        "modules": [
          "Blockchain fundamentals",
          "Wallets and transactions",
          "Decentralised finance"
        ]
      },
      {
        "id": "carbon-reporting",
        "title": "Carbon Reporting & Greenhouse Gas Measurement",
        "outcome": "Identify a major emissions source and propose a measurable reduction action.",
        "modules": [
          "Greenhouse gas measurement",
          "Emissions hotspots",
          "Reduction planning"
        ]
      }
    ]
  },
  {
    "title": "Leadership & communication",
    "art": "people",
    "summary": "Teams will learn to set priorities, build trust and present ideas clearly.",
    "courses": [
      {
        "id": "leading-with-clarity",
        "title": "Leading with Clarity: From Strategy to Team Results",
        "outcome": "Turn a business objective into a team plan with measurable targets.",
        "modules": [
          "Team goal setting",
          "Communicating priorities",
          "Performance tracking"
        ]
      },
      {
        "id": "people-relationship-management",
        "title": "Effective People and Relationship Management",
        "outcome": "Plan a team conversation that clarifies expectations and encourages input.",
        "modules": [
          "Building trust",
          "Workplace communication",
          "Employee engagement"
        ]
      },
      {
        "id": "customer-relationships",
        "title": "Manage and Strengthen Customer Relationships",
        "outcome": "Use customer feedback to plan and track a follow-up.",
        "modules": [
          "Client records",
          "Customer satisfaction trends",
          "Retention and follow-up"
        ]
      },
      {
        "id": "presentation-storytelling",
        "title": "Effective Presentation and Storytelling",
        "outcome": "Present a recommendation through a story tailored to the audience.",
        "modules": [
          "Audience analysis",
          "Story structure",
          "Presentation delivery"
        ]
      }
    ]
  },
  {
    "title": "Workplace skills",
    "art": "growth",
    "summary": "Teams will learn to decide under pressure, resolve disagreements and build healthier work habits.",
    "courses": [
      {
        "id": "critical-thinking",
        "title": "Critical Thinking & Problem-Solving",
        "outcome": "Use evidence to identify a root cause and test a proposed solution.",
        "modules": [
          "Facts and assumptions",
          "Logical fallacies",
          "Root cause analysis"
        ]
      },
      {
        "id": "workplace-conflict",
        "title": "Managing Conflict in the Workplace",
        "outcome": "Plan a response to a workplace disagreement and anticipate possible risks.",
        "modules": [
          "Difficult conversations",
          "Identifying causes of conflict",
          "Risk and contingency planning"
        ]
      },
      {
        "id": "stress-resilience",
        "title": "Manage Stress and Build Mental Resilience",
        "outcome": "Use staff feedback to recommend an improvement to a wellness programme.",
        "modules": [
          "Workplace wellness programmes",
          "Employee feedback",
          "Evaluating wellness initiatives"
        ]
      },
      {
        "id": "personal-growth-productivity",
        "title": "Enhance Personal Growth & Increase Productivity",
        "outcome": "Prioritise a week’s work and choose a measure to review progress.",
        "modules": [
          "Goal alignment",
          "Task prioritisation",
          "Progress reviews"
        ]
      }
    ]
  }
];

const courses = new Map(COURSES.map(course => [course.id, course]));
for (const section of sections) {
  for (const course of section.courses) {
    const {fee, source} = courses.get(course.id);
    course.fee = fee;
    course.url = source;
  }
}

export const byId = new Map(sections.flatMap(s => s.courses.map(c => [c.id, c])));
